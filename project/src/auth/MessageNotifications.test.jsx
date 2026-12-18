import { act, render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import MessageNotifications, { useMessageNotifications } from './MessageNotifications';
import { watchIncomingMessages, watchMessageRead, markMessagesRead } from './messages';
vi.mock('./messages', () => ({ watchIncomingMessages: vi.fn(), watchMessageRead: vi.fn(), markMessagesRead: vi.fn() }));
const contact = { id: 'pair', clientId: 'client', photographerId: 'photo', clientName: 'Client', photographerName: 'Photographer', status: 'accepted' };
const time = number => ({ toMillis: () => number });
let incoming, read, stop;
function View() {
  const value = useMessageNotifications();
  return <><p data-testid="unread">{value.unread}</p>{value.notifications.map(item => <a key={item.id} href={item.url}>{item.message}</a>)}<button onClick={() => value.markRead('pair')}>Read</button></>;
}
beforeEach(() => {
  vi.clearAllMocks(); stop = vi.fn();
  watchIncomingMessages.mockImplementation((_id, _sender, callback) => { incoming = callback; return stop; });
  watchMessageRead.mockImplementation((_id, _uid, callback) => { read = callback; return stop; });
  markMessagesRead.mockResolvedValue(undefined);
});
test.each([['client', 'client', 'photo', '/client-dashboard?photographer=photo&tab=Messages'], ['photographer', 'photo', 'client', '/photographer-dashboard?client=client&tab=Messages']])('%s receives exact unread counts and conversation links', (role, uid, peer, url) => {
  render(<MessageNotifications user={{ uid, role }} requests={[contact]}><View /></MessageNotifications>);
  expect(watchIncomingMessages).toHaveBeenCalledWith('pair', peer, expect.any(Function), expect.any(Function));
  act(() => incoming([{ id: 'old', text: 'Old', createdAt: time(100) }, { id: 'new', text: 'New message', createdAt: time(200) }]));
  expect(screen.getByTestId('unread')).toHaveTextContent('0');
  act(() => read(null)); expect(screen.getByTestId('unread')).toHaveTextContent('2');
  expect(screen.getByRole('link')).toHaveAttribute('href', url);
  fireEvent.click(screen.getByText('Read')); expect(markMessagesRead).toHaveBeenCalledWith('pair', expect.objectContaining({ toMillis: expect.any(Function) }));
  expect(markMessagesRead.mock.calls[0][1].toMillis()).toBe(200);
  act(() => read(time(200))); expect(screen.getByTestId('unread')).toHaveTextContent('0');
  act(() => incoming([{ id: 'third', text: 'Next', createdAt: time(300) }]));
  expect(screen.getByTestId('unread')).toHaveTextContent('1');
});
test('account changes discard old data and stop listeners; pending contacts are excluded', () => {
  const view = render(<MessageNotifications user={{ uid: 'client' }} requests={[contact]}><View /></MessageNotifications>);
  const previous = incoming;
  act(() => { incoming([{ text: 'Private', createdAt: time(200) }]); read(null); });
  expect(screen.getByTestId('unread')).toHaveTextContent('1');
  view.rerender(<MessageNotifications user={{ uid: 'other' }} requests={[]}><View /></MessageNotifications>);
  act(() => previous([{ text: 'Stale', createdAt: time(300) }]));
  expect(screen.getByTestId('unread')).toHaveTextContent('0'); expect(stop).toHaveBeenCalledTimes(2);
  view.rerender(<MessageNotifications user={{ uid: 'client' }} requests={[{ ...contact, status: 'pending' }]}><View /></MessageNotifications>);
  expect(watchIncomingMessages).toHaveBeenCalledTimes(1);
});
