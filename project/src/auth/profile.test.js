import { vi } from 'vitest';
import { createProfile, loadProfile } from './profile';
vi.mock('./firebase', () => ({ getDatabase: () => 'database' }));
vi.mock('firebase/firestore', () => ({ doc: vi.fn((...parts) => parts), getDocFromServer: vi.fn(), setDoc: vi.fn(), updateDoc: vi.fn(), serverTimestamp: () => 'server-time' }));
import { getDocFromServer, setDoc, updateDoc } from 'firebase/firestore';
beforeEach(() => vi.clearAllMocks());
test('loads role from the server profile instead of caller-supplied account fields', async () => {
  getDocFromServer.mockResolvedValue({ exists: () => true, data: () => ({ role: 'client', displayName: 'User' }) });
  const profile = await loadProfile({ uid: 'u1', email: 'user@example.com', role: 'photographer' });
  expect(profile.role).toBe('client');
  expect(getDocFromServer).toHaveBeenCalledWith(['database', 'users', 'u1']);
});
test.each([null, 'admin'])('rejects missing or invalid roles: %s', async role => {
  getDocFromServer.mockResolvedValue({ exists: () => role !== null, data: () => ({ role }) });
  await expect(loadProfile({ uid: 'u1' })).rejects.toThrow('profile is unavailable');
});
test('never writes a password into a profile', async () => {
  await createProfile({ uid: 'u1', password: 'secret' }, 'User', 'client');
  expect(setDoc).toHaveBeenCalledWith(['database', 'users', 'u1'], { displayName: 'User', role: 'client', createdAt: 'server-time' });
});
test('rejects arbitrary roles before writing', async () => {
  await expect(createProfile({ uid: 'u1' }, 'User', 'admin')).rejects.toThrow('Choose Client or Photographer');
  expect(setDoc).not.toHaveBeenCalled();
});

test('new photographer profiles include the account email', async () => {
  await createProfile({ uid: 'p1', email: 'photo@example.com' }, 'Photographer', 'photographer');
  expect(setDoc).toHaveBeenCalledWith(['database', 'users', 'p1'], { displayName: 'Photographer', email: 'photo@example.com', role: 'photographer', createdAt: 'server-time' });
});
test('existing photographers backfill their own email at login', async () => {
  getDocFromServer.mockResolvedValue({ exists: () => true, data: () => ({ role: 'photographer', displayName: 'Photographer' }) });
  await loadProfile({ uid: 'p1', email: 'photo@example.com' });
  expect(updateDoc).toHaveBeenCalledWith(['database', 'users', 'p1'], { email: 'photo@example.com' });
});
test('deleted photographers do not republish their email', async () => {
  getDocFromServer.mockResolvedValue({ exists: () => true, data: () => ({ role: 'photographer', deleted: true }) });
  await loadProfile({ uid: 'p1', email: 'photo@example.com' });
  expect(updateDoc).not.toHaveBeenCalled();
});
