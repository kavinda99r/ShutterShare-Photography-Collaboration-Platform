import { vi } from 'vitest';
import { changePassword, deleteAccount } from './account';
vi.mock('./contacts', () => ({ redactContactRequests: vi.fn().mockResolvedValue(undefined) }));
vi.mock('./firebase', () => ({ getClientAuth: () => ({ currentUser: { uid: 'u1', email: 'user@example.com' } }), getDatabase: () => 'db' }));
vi.mock('firebase/auth', () => ({ EmailAuthProvider: { credential: vi.fn((email, password) => ({ email, password })) }, reauthenticateWithCredential: vi.fn(), updatePassword: vi.fn(), deleteUser: vi.fn() }));
vi.mock('firebase/firestore', () => ({ doc: (...parts) => parts, updateDoc: vi.fn(), deleteField: () => 'deleted-field' }));
import { reauthenticateWithCredential, updatePassword, deleteUser } from 'firebase/auth';
import { updateDoc } from 'firebase/firestore';
beforeEach(() => {
  vi.clearAllMocks();
  reauthenticateWithCredential.mockResolvedValue(undefined);
  updatePassword.mockResolvedValue(undefined);
  deleteUser.mockResolvedValue(undefined);
  updateDoc.mockResolvedValue(undefined);
});
test('checks current password before changing the password', async () => {
  await changePassword('OldPassword123!', 'NewPassword123!');
  expect(reauthenticateWithCredential).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1' }), { email: 'user@example.com', password: 'OldPassword123!' });
  expect(updatePassword).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1' }), 'NewPassword123!');
});
test('wrong current password prevents any account changes', async () => {
  reauthenticateWithCredential.mockRejectedValue(new Error('Incorrect password'));
  await expect(changePassword('wrong', 'NewPassword123!')).rejects.toThrow();
  await expect(deleteAccount('wrong')).rejects.toThrow();
  expect(updatePassword).not.toHaveBeenCalled(); expect(updateDoc).not.toHaveBeenCalled(); expect(deleteUser).not.toHaveBeenCalled();
});
test('weak new passwords are rejected', async () => {
  await expect(changePassword('CurrentPassword123!', 'weak')).rejects.toThrow('12–128');
  expect(updatePassword).not.toHaveBeenCalled();
});
test('deletion removes profile details before authentication, retaining immutable role', async () => {
  await deleteAccount('CurrentPassword123!');
  expect(updateDoc).toHaveBeenCalledWith(['db', 'users', 'u1'], { displayName: 'deleted-field', email: 'deleted-field', phone: 'deleted-field', eventTypes: 'deleted-field', briefDescription: 'deleted-field', detailedDescription: 'deleted-field', isAvailable: 'deleted-field', deleted: true });
  expect(deleteUser).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1' }));
  expect(updateDoc.mock.invocationCallOrder[0]).toBeLessThan(deleteUser.mock.invocationCallOrder[0]);
});
test('cleanup permission failure preserves the authentication account', async () => {
  updateDoc.mockRejectedValue(new Error('Permission denied'));
  await expect(deleteAccount('CurrentPassword123!')).rejects.toThrow();
  expect(deleteUser).not.toHaveBeenCalled();
});
test('partial authentication deletion failure asks the user to retry', async () => {
  deleteUser.mockRejectedValue(new Error('Network error'));
  await expect(deleteAccount('CurrentPassword123!')).rejects.toThrow('Retry deleting');
});
