import { doc, getDocFromServer, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getDatabase } from './firebase';

export const validRole = role => ['client', 'photographer'].includes(role);
export async function createProfile(user, displayName, role) {
  if (!validRole(role)) throw new Error('Choose Client or Photographer.');
  await setDoc(doc(getDatabase(), 'users', user.uid), { displayName, role, ...(role === 'photographer' ? { email: user.email } : {}), createdAt: serverTimestamp() });
}
export async function loadProfile(account) {
  const snapshot = await getDocFromServer(doc(getDatabase(), 'users', account.uid));
  if (!snapshot.exists() || !validRole(snapshot.data().role)) throw new Error('Your account profile is unavailable. Please contact support.');
  const profile = snapshot.data();
  // Older profiles did not save email; migrate the owner's email at their next login.
  if (profile.role === 'photographer' && !profile.deleted && profile.email !== account.email) {
    await updateDoc(doc(getDatabase(), 'users', account.uid), { email: account.email });
  }
  return {
    uid: account.uid, email: account.email, displayName: profile.displayName || '', role: profile.role, deletionPending: profile.deleted === true,
    phone: profile.phone || '', eventTypes: profile.eventTypes || [], briefDescription: profile.briefDescription || '', detailedDescription: profile.detailedDescription || '', isAvailable: profile.isAvailable === true,
  };
}
