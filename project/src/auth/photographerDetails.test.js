import { vi } from 'vitest';
import { normalizePhotographerDetails, savePhotographerDetails, saveAvailability } from './photographerDetails';
vi.mock('./firebase', () => ({ getDatabase: () => 'db' }));
vi.mock('firebase/firestore', () => ({ doc: (...parts) => parts, updateDoc: vi.fn() }));
import { updateDoc } from 'firebase/firestore';
const values = { eventTypes: ['Weddings'], briefDescription: 'One sentence.', detailedDescription: 'Package details.' };
beforeEach(() => vi.clearAllMocks());
test('saves only allowed photographer fields and trims input', async () => {
  await savePhotographerDetails('p1', { ...values, briefDescription: '  One sentence.  ', role: 'admin' });
  expect(updateDoc).toHaveBeenCalledWith(['db', 'users', 'p1'], values);
});
test.each([
  { eventTypes: ['Weddings', 'weddings'] },
  { eventTypes: Array.from({ length: 11 }, (_, index) => `Event ${index}`) },
  { eventTypes: ['a'.repeat(31)] }, { briefDescription: 'a'.repeat(181) },
  { detailedDescription: 'a'.repeat(6001) },
])('rejects invalid fields before writing: %j', async invalid => {
  await expect(savePhotographerDetails('p1', { ...values, ...invalid })).rejects.toThrow();
  expect(updateDoc).not.toHaveBeenCalled();
});
test('empty optional details are allowed', () => {
  expect(normalizePhotographerDetails({ eventTypes: [], briefDescription: '', detailedDescription: '' })).toEqual({ eventTypes: [], briefDescription: '', detailedDescription: '' });
});
test('availability requires a boolean', async () => {
  await expect(saveAvailability('p1', 'yes')).rejects.toThrow();
  expect(updateDoc).not.toHaveBeenCalled();
});
