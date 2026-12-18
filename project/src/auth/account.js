import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, deleteUser } from 'firebase/auth';
import { doc, updateDoc, deleteField } from 'firebase/firestore';
import { getClientAuth, getDatabase } from './firebase';
import { redactContactRequests } from './contacts';

async function reauthenticate(password) {
  const account = getClientAuth().currentUser;
  if (!account?.email) throw new Error('Please log in again.');
  await reauthenticateWithCredential(account, EmailAuthProvider.credential(account.email, password));
  return account;
}
export async function changePassword(currentPassword, newPassword) {
  if (newPassword.length < 12 || newPassword.length > 128 || !/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^a-zA-Z0-9]/.test(newPassword)) throw new Error('Use 12–128 characters with uppercase, lowercase, a number and a symbol.');
  const account = await reauthenticate(currentPassword);
  await updatePassword(account, newPassword);
}
export async function deleteAccount(password) {
  const account = await reauthenticate(password);
  // Keep an immutable role tombstone so a failed Auth deletion cannot allow role reassignment.
  await updateDoc(doc(getDatabase(), 'users', account.uid), {
    displayName: deleteField(), email: deleteField(), phone: deleteField(), eventTypes: deleteField(),
    briefDescription: deleteField(), detailedDescription: deleteField(), isAvailable: deleteField(), deleted: true,
  });
  try { await redactContactRequests(account.uid); await deleteUser(account); }
  catch { throw new Error('Profile details were removed, but account deletion did not finish. Retry deleting your account.'); }
}
export function accountError(error) {
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(error.code)) return 'Your current password is incorrect.';
  if (error.code === 'auth/too-many-requests') return 'Too many attempts. Please try again later.';
  if (error.code === 'permission-denied') return 'Account deletion is unavailable. Please contact support to check the profile security rules.';
  if (error.code?.startsWith('auth/')) return 'Unable to update your account. Please try again.';
  return error.message || 'Unable to update your account. Please try again.';
}
