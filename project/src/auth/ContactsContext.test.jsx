import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import ContactsProvider, { useContacts } from './ContactsContext';
import { useAuth } from './AuthContext';
import { watchRequests, watchNotificationRead } from './contacts';
vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('./contacts', async importOriginal => ({ ...await importOriginal(), watchRequests: vi.fn(), watchNotificationRead: vi.fn() }));
let requestCallback, readCallback, stopRequests, stopRead;
const request = { id: 'r1', clientId: 'client', photographerId: 'photo', clientName: 'Client', photographerName: 'Photo', clientEmail: 'client@example.com', status: 'accepted', createdAt: 2000, respondedAt: 3000 };
function View() {
  const state = useContacts();
  return <><p data-testid="count">{state.requests.length}</p><p data-testid="unread">{state.unread}</p><p data-testid="loading">{String(state.loading)}</p></>;
}
beforeEach(() => {
  vi.clearAllMocks(); stopRequests = vi.fn(); stopRead = vi.fn();
  useAuth.mockReturnValue({ user: { uid: 'client', role: 'client' } });
  watchRequests.mockImplementation((_user, callback) => { requestCallback = callback; return stopRequests; });
  watchNotificationRead.mockImplementation((_uid, callback) => { readCallback = callback; return stopRead; });
});
test('unread counts wait for read state, then update live and clear at the read cursor', async () => {
  render(<ContactsProvider><View /></ContactsProvider>);
  await act(async () => requestCallback([request]));
  expect(screen.getByTestId('unread')).toHaveTextContent('0');
  await act(async () => readCallback(1000));
  expect(screen.getByTestId('unread')).toHaveTextContent('2');
  await act(async () => readCallback(3000));
  expect(screen.getByTestId('unread')).toHaveTextContent('0');
  fireEvent(window, new Event('focus'));
  expect(watchRequests).toHaveBeenCalledTimes(1); expect(watchNotificationRead).toHaveBeenCalledTimes(1);
});
test('changing accounts clears prior data and unsubscribes old listeners', async () => {
  const view = render(<ContactsProvider><View /></ContactsProvider>);
  const oldCallback = requestCallback;
  await act(async () => requestCallback([request]));
  expect(screen.getByTestId('count')).toHaveTextContent('1');
  useAuth.mockReturnValue({ user: { uid: 'other', role: 'client' } });
  view.rerender(<ContactsProvider><View /></ContactsProvider>);
  expect(screen.getByTestId('count')).toHaveTextContent('0'); expect(stopRequests).toHaveBeenCalled(); expect(stopRead).toHaveBeenCalled();
  await act(async () => oldCallback([request]));
  expect(screen.getByTestId('count')).toHaveTextContent('0');
  await act(async () => requestCallback([]));
  expect(screen.getByTestId('loading')).toHaveTextContent('false');
});
