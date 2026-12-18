import { act, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import NotificationDismissals, { dismissNotification, useNotificationDismissals } from './NotificationDismissals';
import { onSnapshot, runTransaction } from 'firebase/firestore';
const state = vi.hoisted(() => ({ uid: 'client' }));
vi.mock('./firebase', () => ({ getDatabase: () => 'db', getClientAuth: () => ({ currentUser: { uid: state.uid } }) }));
vi.mock('firebase/firestore', () => ({ collection: (...args) => args.slice(1).join('/'), doc: (...args) => args.slice(1).join('/'), onSnapshot: vi.fn(), runTransaction: vi.fn() }));
const time = n => ({ toMillis: () => n });
let callback, stop;
beforeEach(() => { vi.clearAllMocks(); state.uid = 'client'; stop = vi.fn(); onSnapshot.mockImplementation((_ref, receive) => { callback = receive; return stop; }); });
function View() { const value = useNotificationDismissals(); return <><p data-testid="old">{String(value.hidden({ id: 'message:pair', time: time(100) }))}</p><p data-testid="new">{String(value.hidden({ id: 'message:pair', time: time(200) }))}</p></>; }
test('dismissals persist per user and older dismissal cannot hide a newer message', () => {
  const view = render(<NotificationDismissals user={{ uid: 'client' }}><View /></NotificationDismissals>);
  act(() => callback({ docs: [{ id: encodeURIComponent('message:pair'), data: () => ({ through: time(100) }) }] }));
  expect(screen.getByTestId('old')).toHaveTextContent('true'); expect(screen.getByTestId('new')).toHaveTextContent('false');
  const stale = callback;
  view.rerender(<NotificationDismissals user={{ uid: 'other' }}><View /></NotificationDismissals>);
  act(() => stale({ docs: [{ id: encodeURIComponent('message:pair'), data: () => ({ through: time(300) }) }] }));
  expect(screen.getByTestId('old')).toHaveTextContent('false'); expect(stop).toHaveBeenCalled();
});
test('writes only the authenticated user dismissal with a monotonic event cursor', async () => {
  const transaction = { get: vi.fn(async () => ({ exists: () => true, data: () => ({ through: time(100) }) })), set: vi.fn() };
  runTransaction.mockImplementation(async (_db, fn) => fn(transaction));
  const through = time(200); await dismissNotification('event:pair', through);
  expect(transaction.set).toHaveBeenCalledWith('users/client/notificationDismissals/event%3Apair', { through });
  transaction.set.mockClear(); await dismissNotification('event:pair', time(50)); expect(transaction.set).not.toHaveBeenCalled();
});
