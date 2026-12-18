import { vi } from 'vitest';
import { saveAccountDetails } from './accountDetails';
vi.mock('./firebase', () => ({ getDatabase: () => 'db' }));
vi.mock('firebase/firestore', () => ({ doc: (...parts) => parts, updateDoc: vi.fn() }));
import { updateDoc } from 'firebase/firestore';
beforeEach(() => vi.clearAllMocks());
test('saves trimmed name and phone without changing email, role or photography details', async () => {
  await saveAccountDetails('u1', { displayName: '  New Name  ', phone: '  +94 77 123 4567  ', role: 'admin', email: 'other@example.com' });
  expect(updateDoc).toHaveBeenCalledWith(['db', 'users', 'u1'], { displayName: 'New Name', phone: '+94 77 123 4567' });
});
test.each([{ displayName: ' ' }, { displayName: 'A' }, { displayName: 'A'.repeat(81) }, { phone: 'invalid phone' }])('rejects invalid account fields before writing: %j', async invalid => {
  await expect(saveAccountDetails('u1', { displayName: 'Name', phone: '', ...invalid })).rejects.toThrow();
  expect(updateDoc).not.toHaveBeenCalled();
});
test('allows an empty optional phone number', async () => {
  await saveAccountDetails('u1', { displayName: 'Name', phone: '' });
  expect(updateDoc).toHaveBeenCalledWith(['db', 'users', 'u1'], { displayName: 'Name', phone: '' });
});
