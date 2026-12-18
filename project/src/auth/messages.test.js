import { beforeEach, expect, test, vi } from 'vitest';
import { sendMessage, watchMessages, markMessagesRead } from './messages';
import { addDoc, onSnapshot, runTransaction } from 'firebase/firestore';
const state = vi.hoisted(() => ({ account: { uid: 'client' } }));
vi.mock('./firebase', () => ({ getDatabase: () => 'db', getClientAuth: () => ({ currentUser: state.account }) }));
vi.mock('firebase/firestore', () => ({ collection: (...args) => args.slice(1).join('/'), doc: (...args) => args.slice(1).join('/'), runTransaction: vi.fn(), addDoc: vi.fn(), onSnapshot: vi.fn(), query: (...args) => args, where: (...args) => args, orderBy: (...args) => args, limit: count => count, serverTimestamp: () => 'server-time' }));
beforeEach(() => { vi.clearAllMocks(); state.account = { uid: 'client' }; });
test('sends trimmed text with authenticated sender and server timestamp', async () => {
  await sendMessage('pair', ' Hello ');
  expect(addDoc).toHaveBeenCalledWith('contactRequests/pair/messages', { senderId: 'client', text: 'Hello', createdAt: 'server-time' });
});
test('rejects empty, oversized and unauthenticated sends', async () => {
  await expect(sendMessage('pair', '  ')).rejects.toThrow();
  await expect(sendMessage('pair', 'a'.repeat(4001))).rejects.toThrow();
  state.account = null; await expect(sendMessage('pair', 'Hello')).rejects.toThrow();
  expect(addDoc).not.toHaveBeenCalled();
});
test('message read cursors advance transactionally for the authenticated account and never regress', async () => {
  const time = n => ({ toMillis: () => n });
  const transaction = { get: vi.fn(async () => ({ exists: () => true, data: () => ({ lastReadAt: time(100) }) })), set: vi.fn() };
  runTransaction.mockImplementation(async (_db, callback) => callback(transaction));
  const latest = time(200); await markMessagesRead('pair', latest);
  expect(transaction.set).toHaveBeenCalledWith('contactRequests/pair/messageReads/client', { lastReadAt: latest });
  transaction.set.mockClear(); await markMessagesRead('pair', time(50)); expect(transaction.set).not.toHaveBeenCalled();
});
test('subscribes to the latest 100 messages and presents chronological order', () => {
  const change = vi.fn(), error = vi.fn(), stop = vi.fn(); onSnapshot.mockReturnValue(stop);
  expect(watchMessages('pair', change, error)).toBe(stop);
  const [query, receive, fail] = onSnapshot.mock.calls[0];
  expect(query).toEqual(['contactRequests/pair/messages', ['createdAt', 'desc'], 100]); expect(fail).toBe(error);
  receive({ docs: ['new', 'old'].map(id => ({ id, data: () => ({ text: id }), metadata: { hasPendingWrites: false } })) });
  expect(change.mock.calls[0][0].map(item => item.id)).toEqual(['old', 'new']);
});
