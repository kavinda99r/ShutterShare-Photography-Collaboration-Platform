import { vi } from 'vitest';
import { watchPhotographers } from './photographers';
vi.mock('./firebase', () => ({ getDatabase: () => 'db' }));
vi.mock('firebase/firestore', () => ({ collection: (...parts) => parts, where: (...parts) => parts, query: (...parts) => parts, onSnapshot: vi.fn() }));
import { onSnapshot } from 'firebase/firestore';
test('queries photographer roles, excludes deleted records and returns directory fields only', () => {
  const stop = vi.fn();
  onSnapshot.mockImplementation((_query, callback) => {
    callback({ docs: [
      { id: 'z', data: () => ({ displayName: 'Zara', email: 'z@example.com', role: 'photographer', createdAt: 123 }) },
      { id: 'd', data: () => ({ deleted: true, role: 'photographer' }) },
      { id: 'a', data: () => ({ displayName: 'Alex', role: 'photographer' }) },
    ] });
    return stop;
  });
  const change = vi.fn(); const error = vi.fn();
  expect(watchPhotographers(change, error)).toBe(stop);
  expect(onSnapshot).toHaveBeenCalledWith([['db', 'users'], ['role', '==', 'photographer']], expect.any(Function), error);
  expect(change).toHaveBeenCalledWith([{ id: 'a', displayName: 'Alex', email: '', eventTypes: [], isAvailable: false }, { id: 'z', displayName: 'Zara', email: 'z@example.com', eventTypes: [], isAvailable: false }]);
});
