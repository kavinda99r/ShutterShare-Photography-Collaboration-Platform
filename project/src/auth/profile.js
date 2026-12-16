import { doc, getDocFromServer, setDoc, serverTimestamp } from 'firebase/firestore';
import { getDatabase } from './firebase';

export const validRole = role => ['client', 'photographer'].includes(role);
export async function createProfile(user, displayName, role) {
  if (!validRole(role)) throw new Error('Choose Client or Photographer.');
  await setDoc(doc(getDatabase(), 'users', user.uid), { displayName, role, createdAt: serverTimestamp() });
}
export async function loadProfile(account) {
  const snapshot = await getDocFromServer(doc(getDatabase(), 'users', account.uid));
  if (!snapshot.exists() || !validRole(snapshot.data().role)) throw new Error('Your account profile is unavailable. Please contact support.');
  const profile = snapshot.data();
  return { uid: account.uid, email: account.email, displayName: profile.displayName || '', role: profile.role, deletionPending: profile.deleted === true };
}
