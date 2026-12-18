import { beforeEach, expect, test, vi } from 'vitest';
import { requestId, sendContactRequest, respondToRequest, requestNotifications, redactContactRequests, markNotificationsRead, removeContact, visibleContact } from './contacts';
const state = vi.hoisted(() => ({ account: { uid: 'client', email: 'client@example.com' } }));
vi.mock('./firebase', () => ({ getDatabase: () => 'db', getClientAuth: () => ({ currentUser: state.account }) }));
vi.mock('firebase/firestore', () => ({
  collection: (...args) => args.slice(1).join('/'), doc: (...args) => args.slice(1).join('/'), query: (...args) => args, where: (...args) => args,
  runTransaction: vi.fn(), limit: count => count, serverTimestamp: () => 'server-time', onSnapshot: vi.fn(), setDoc: vi.fn(), getDocs: vi.fn(), writeBatch: vi.fn(),
}));
import { runTransaction, getDocs, writeBatch } from 'firebase/firestore';
let documents, transaction;
const snapshot = data => ({ exists: () => data !== undefined, data: () => data });
const request = { clientId: 'client', photographerId: 'photo', clientName: 'Client Name', clientEmail: 'client@example.com', clientPhone: '', photographerName: 'Photo Name', photographerEmail: 'photo@example.com', status: 'pending', createdAt: 1000, respondedAt: null, clientDeleted: false, photographerDeleted: false };
beforeEach(() => {
  vi.clearAllMocks(); state.account = { uid: 'client', email: 'client@example.com' };
  documents = new Map([['users/client', { displayName: 'Client Name', role: 'client' }], ['users/photo', { displayName: 'Photo Name', email: 'photo@example.com', role: 'photographer' }]]);
  transaction = { get: vi.fn(async path => snapshot(documents.get(path))), set: vi.fn(), update: vi.fn((path, patch) => documents.set(path, { ...documents.get(path), ...patch })), delete: vi.fn() };
  getDocs.mockResolvedValue({ docs: [] });
  runTransaction.mockImplementation(async (_db, operation) => operation(transaction));
});
test('canonical pair IDs distinguish ambiguous-looking identifiers', () => {
  expect(requestId('a:b', 'c')).not.toBe(requestId('a', 'b:c'));
  expect(requestId('client', 'photo')).toBe('6:client:photo');
});
test.each(['client', 'photo'])('%s can permanently delete the shared connection after cleanup', async uid => {
  state.account = { uid }; documents.set('contactRequests/r1', { ...request, status: 'accepted' });
  await removeContact('r1'); expect(transaction.update).toHaveBeenCalledWith('contactRequests/r1', { status: 'deleting', deletionStartedAt: 'server-time' });
  expect(transaction.delete).toHaveBeenCalledWith('contactRequests/r1');
  expect(getDocs).toHaveBeenCalledTimes(2);
});
test('contact removal rejects outsiders and pending requests', async () => {
  documents.set('contactRequests/r1', { ...request, status: 'accepted' }); state.account = { uid: 'outsider' };
  await expect(removeContact('r1')).rejects.toThrow();
  state.account = { uid: 'client' }; documents.set('contactRequests/r1', request);
  await expect(removeContact('r1')).rejects.toThrow(); expect(transaction.update).not.toHaveBeenCalled();
});
test('old archives no longer hide connections; interrupted deletions can be retried by either person', () => {
  const archived = { ...request, status: 'accepted', clientArchived: true };
  expect(visibleContact(archived, 'client')).toBe(true); expect(visibleContact(archived, 'photographer')).toBe(true);
  expect(visibleContact({ ...archived, status: 'deleting' }, 'client')).toBe(true);
});
test('deletes messages and both read markers before deleting the request', async () => {
  documents.set('contactRequests/r1', { ...request, status: 'accepted' });
  const batch = { delete: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) }; writeBatch.mockReturnValue(batch);
  getDocs.mockResolvedValueOnce({ docs: [{ ref: 'message1' }, { ref: 'message2' }] }).mockResolvedValueOnce({ docs: [] }).mockResolvedValueOnce({ docs: [{ ref: 'client-read' }, { ref: 'photo-read' }] }).mockResolvedValueOnce({ docs: [] });
  await removeContact('r1');
  expect(batch.delete.mock.calls.flat()).toEqual(['message1', 'message2', 'client-read', 'photo-read']);
  expect(batch.commit).toHaveBeenCalledTimes(2); expect(transaction.delete).toHaveBeenCalled();
});
test('failed child cleanup leaves a locked parent and can be resumed', async () => {
  documents.set('contactRequests/r1', { ...request, status: 'accepted' });
  getDocs.mockRejectedValueOnce(new Error('Offline'));
  await expect(removeContact('r1')).rejects.toThrow('Offline'); expect(transaction.delete).not.toHaveBeenCalled();
  expect(documents.get('contactRequests/r1').status).toBe('deleting');
  await removeContact('r1'); expect(transaction.delete).toHaveBeenCalled();
});
test('creates one pending request with authoritative participant snapshots and server time', async () => {
  await sendContactRequest('photo');
  expect(transaction.set).toHaveBeenCalledWith('contactRequests/6:client:photo', { ...request, createdAt: 'server-time' });
});
test.each(['pending', 'accepted', 'declined'])('never overwrites an existing %s request', async status => {
  documents.set('contactRequests/6:client:photo', { ...request, status });
  await expect(sendContactRequest('photo')).rejects.toThrow(); expect(transaction.set).not.toHaveBeenCalled();
});
test('does not create a request for a deleted photographer or from the wrong role', async () => {
  documents.set('users/photo', { role: 'photographer', deleted: true });
  await expect(sendContactRequest('photo')).rejects.toThrow('no longer available');
  documents.set('users/photo', { role: 'photographer', displayName: 'Photo' });
  documents.set('users/client', { role: 'photographer' });
  await expect(sendContactRequest('photo')).rejects.toThrow('client account'); expect(transaction.set).not.toHaveBeenCalled();
});
test.each(['accepted', 'declined'])('only the recipient can change pending requests to %s', async decision => {
  documents.set('contactRequests/r1', request);
  await expect(respondToRequest('r1', decision)).rejects.toThrow('cannot respond');
  expect(transaction.update).not.toHaveBeenCalled();
  state.account = { uid: 'photo', email: 'photo@example.com' };
  await respondToRequest('r1', decision);
  expect(transaction.update).toHaveBeenCalledWith('contactRequests/r1', { status: decision, respondedAt: 'server-time' });
});
test('a response already handled in another tab cannot be overwritten', async () => {
  state.account = { uid: 'photo' }; documents.set('contactRequests/r1', { ...request, status: 'accepted' });
  await expect(respondToRequest('r1', 'declined')).rejects.toThrow('already been answered'); expect(transaction.update).not.toHaveBeenCalled();
});
test('invalid decisions and self-contact are rejected', async () => {
  await expect(respondToRequest('r1', 'pending')).rejects.toThrow();
  await expect(sendContactRequest('client')).rejects.toThrow(); expect(runTransaction).not.toHaveBeenCalled();
});
test('both parties get precise creation and response notifications in chronological order', () => {
  const accepted = { ...request, id: 'r1', status: 'accepted', respondedAt: 2000 };
  const client = requestNotifications([accepted], { role: 'client' });
  expect(client.map(item => item.title)).toEqual(['Request accepted', 'Contact request sent']);
  expect(client[0].message).toBe('Photo Name accepted your contact request.');
  const photographer = requestNotifications([{ ...request, id: 'r2' }], { role: 'photographer' });
  expect(photographer[0].actionable).toBe(true); expect(photographer[0].message).toContain('client@example.com');
  expect(requestNotifications([{ ...accepted, clientDeleted: true }], { role: 'photographer' })).toEqual([]);
});
test('account deletion redacts only the deleting party and retains the other participant', async () => {
  getDocs.mockResolvedValueOnce({ docs: [{ ref: 'request-ref', data: () => request }] }).mockResolvedValueOnce({ docs: [] });
  const batch = { update: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) }; writeBatch.mockReturnValue(batch);
  await redactContactRequests('client');
  expect(batch.update).toHaveBeenCalledWith('request-ref', { clientName: 'Deleted account', clientEmail: '', clientPhone: '', clientDeleted: true });
  expect(batch.commit).toHaveBeenCalled();
});

test('mark read stops at the latest visible event and never moves another device cursor backwards', async () => {
  const viewed = { toMillis: () => 2000 };
  await markNotificationsRead('client', viewed);
  expect(transaction.set).toHaveBeenCalledWith('users/client/notificationState/contacts', { lastReadAt: viewed });
  transaction.set.mockClear();
  documents.set('users/client/notificationState/contacts', { lastReadAt: { toMillis: () => 3000 } });
  await markNotificationsRead('client', viewed);
  expect(transaction.set).not.toHaveBeenCalled();
});
