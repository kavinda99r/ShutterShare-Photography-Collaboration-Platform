import { addDoc, collection, doc, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, where } from 'firebase/firestore';
import { getClientAuth, getDatabase } from './firebase';

export function watchIncomingMessages(contactId, senderId, onChange, onError) {
  return onSnapshot(query(collection(getDatabase(), 'contactRequests', contactId, 'messages'), where('senderId', '==', senderId)), snapshot => {
    onChange(snapshot.docs.map(item => ({ id: item.id, ...item.data() })).filter(item => item.createdAt?.toMillis?.()));
  }, onError);
}
export function watchMessageRead(contactId, uid, onChange, onError) {
  return onSnapshot(doc(getDatabase(), 'contactRequests', contactId, 'messageReads', uid), snapshot => onChange(snapshot.exists() ? snapshot.data().lastReadAt : null), onError);
}
export async function markMessagesRead(contactId, through) {
  const account = getClientAuth().currentUser;
  if (!account || !through?.toMillis) return;
  const db = getDatabase();
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'contactRequests', contactId, 'messageReads', account.uid);
    const previous = await transaction.get(ref);
    if (previous.exists() && previous.data().lastReadAt.toMillis() >= through.toMillis()) return;
    transaction.set(ref, { lastReadAt: through });
  });
}

export function watchMessages(contactId, onChange, onError) {
  return onSnapshot(query(collection(getDatabase(), 'contactRequests', contactId, 'messages'), orderBy('createdAt', 'desc'), limit(100)), snapshot => {
    onChange(snapshot.docs.map(item => ({ id: item.id, ...item.data(), pending: item.metadata.hasPendingWrites })).reverse());
  }, onError);
}

export async function sendMessage(contactId, value) {
  const account = getClientAuth().currentUser;
  const text = value.trim();
  if (!account) throw new Error('Please log in again.');
  if (!text || text.length > 4000) throw new Error('Enter a message of up to 4,000 characters.');
  await addDoc(collection(getDatabase(), 'contactRequests', contactId, 'messages'), { senderId: account.uid, text, createdAt: serverTimestamp() });
}
