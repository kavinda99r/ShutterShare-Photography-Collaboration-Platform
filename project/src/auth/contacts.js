import { collection, doc, getDocs, limit, onSnapshot, query, runTransaction, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import { getClientAuth, getDatabase } from './firebase';

export function requestId(clientId, photographerId) {
  return `${Array.from(clientId).length}:${clientId}:${photographerId}`;
}
export function watchRequests(user, onChange, onError) {
  const field = user.role === 'client' ? 'clientId' : 'photographerId';
  return onSnapshot(query(collection(getDatabase(), 'contactRequests'), where(field, '==', user.uid)), snapshot => onChange(snapshot.docs.map(item => ({ id: item.id, ...item.data() }))), onError);
}
export function visibleContact(item, role) {
  return ['accepted', 'deleting'].includes(item.status) && !item.clientDeleted && !item.photographerDeleted;
}
export async function removeContact(id) {
  const account = getClientAuth().currentUser;
  if (!account) throw new Error('Please log in again.');
  const db = getDatabase();
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'contactRequests', id);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) throw new Error('This contact is no longer available.');
    const item = snapshot.data();
    if (!['accepted', 'deleting'].includes(item.status) || ![item.clientId, item.photographerId].includes(account.uid)) throw new Error('This contact cannot be deleted.');
    if (item.status !== 'deleting') transaction.update(ref, { status: 'deleting', deletionStartedAt: serverTimestamp() });
  });
  // Lock first so no messages or read markers can arrive while cleaning up.
  // Keep the parent until all children are gone, allowing interrupted cleanup to resume.
  for (const name of ['messages', 'messageReads']) {
    while (true) {
      const snapshot = await getDocs(query(collection(db, 'contactRequests', id, name), limit(400)));
      if (!snapshot.docs.length) break;
      const batch = writeBatch(db);
      snapshot.docs.forEach(item => batch.delete(item.ref));
      await batch.commit();
    }
  }
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'contactRequests', id);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) return;
    if (snapshot.data().status !== 'deleting') throw new Error('The connection changed. Please refresh and try again.');
    transaction.delete(ref);
  });
}
export function watchNotificationRead(userId, onChange, onError) {
  return onSnapshot(doc(getDatabase(), 'users', userId, 'notificationState', 'contacts'), snapshot => onChange(snapshot.exists() ? snapshot.data().lastReadAt : null), onError);
}
export async function markNotificationsRead(userId, through) {
  if (typeof through?.toMillis !== 'function') throw new Error('Wait for notifications to finish loading.');
  const db = getDatabase();
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'users', userId, 'notificationState', 'contacts');
    const previous = await transaction.get(ref);
    if (previous.exists() && millis(previous.data().lastReadAt) >= millis(through)) return;
    transaction.set(ref, { lastReadAt: through });
  });
}
export async function sendContactRequest(photographerId) {
  const account = getClientAuth().currentUser;
  if (!account || account.uid === photographerId) throw new Error('Please sign in with a client account.');
  const db = getDatabase();
  const ref = doc(db, 'contactRequests', requestId(account.uid, photographerId));
  await runTransaction(db, async transaction => {
    const [previous, client, photographer] = await Promise.all([
      transaction.get(ref), transaction.get(doc(db, 'users', account.uid)), transaction.get(doc(db, 'users', photographerId)),
    ]);
    if (previous.exists()) throw new Error(previous.data().status === 'accepted' ? 'You are already connected to this photographer.' : previous.data().status === 'declined' ? 'This contact request has already been declined.' : 'A contact request is already pending.');
    if (!client.exists() || client.data().role !== 'client' || client.data().deleted) throw new Error('An active client account is required.');
    if (!photographer.exists() || photographer.data().role !== 'photographer' || photographer.data().deleted) throw new Error('This photographer is no longer available.');
    transaction.set(ref, {
      clientId: account.uid, photographerId, clientName: client.data().displayName, clientEmail: account.email,
      clientPhone: client.data().phone || '', photographerName: photographer.data().displayName, photographerEmail: photographer.data().email || '',
      status: 'pending', createdAt: serverTimestamp(), respondedAt: null, clientDeleted: false, photographerDeleted: false,
    });
  });
}
export async function respondToRequest(id, decision) {
  if (!['accepted', 'declined'].includes(decision)) throw new Error('Choose accept or decline.');
  const account = getClientAuth().currentUser;
  if (!account) throw new Error('Please log in again.');
  const db = getDatabase();
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'contactRequests', id);
    const request = await transaction.get(ref);
    if (!request.exists() || request.data().photographerId !== account.uid) throw new Error('You cannot respond to this request.');
    if (request.data().status !== 'pending') throw new Error('This request has already been answered.');
    if (request.data().clientDeleted || request.data().photographerDeleted) throw new Error('This account is no longer available.');
    transaction.update(ref, { status: decision, respondedAt: serverTimestamp() });
  });
}
export const millis = time => time?.toMillis?.() ?? (typeof time === 'number' ? time : 0);
export function requestNotifications(requests, user) {
  return requests.filter(item => item.status !== 'deleting' && !item.clientDeleted && !item.photographerDeleted).flatMap(item => {
    const client = user.role === 'client';
    const sent = {
      id: `${item.id}:sent`, request: item, time: item.createdAt,
      title: client ? 'Contact request sent' : 'New contact request',
      message: client ? `Your request to ${item.photographerName} is awaiting a response.` : `${item.clientName} (${item.clientEmail}) wants to contact you.`,
      actionable: !client && item.status === 'pending',
    };
    if (item.status !== 'pending') sent.message = client ? `You sent a contact request to ${item.photographerName}.` : `${item.clientName} sent you a contact request.`;
    const entries = millis(item.createdAt) ? [sent] : [];
    if (item.status !== 'pending' && millis(item.respondedAt)) entries.push({
      id: `${item.id}:response`, request: item, time: item.respondedAt, actionable: false,
      title: `Request ${item.status}`,
      message: client ? `${item.photographerName} ${item.status} your contact request.` : `You ${item.status} the contact request from ${item.clientName}.`,
    });
    return entries;
  }).sort((a, b) => millis(b.time) - millis(a.time) || a.id.localeCompare(b.id));
}
// Remove personal snapshots from request history before Auth account deletion.
export async function redactContactRequests(uid) {
  const db = getDatabase();
  const snapshots = await Promise.all(['clientId', 'photographerId'].map(field => getDocs(query(collection(db, 'contactRequests'), where(field, '==', uid)))));
  const requests = snapshots.flatMap(snapshot => snapshot.docs);
  for (let start = 0; start < requests.length; start += 400) {
    const batch = writeBatch(db);
    for (const item of requests.slice(start, start + 400)) {
      batch.update(item.ref, item.data().clientId === uid ? { clientName: 'Deleted account', clientEmail: '', clientPhone: '', clientDeleted: true } : { photographerName: 'Deleted account', photographerEmail: '', photographerDeleted: true });
    }
    await batch.commit();
  }
}
