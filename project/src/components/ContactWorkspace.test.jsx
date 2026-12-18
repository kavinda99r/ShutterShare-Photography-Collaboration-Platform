import { fireEvent, render, screen, waitFor, act } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import ContactWorkspace from './ContactWorkspace';
import { MemoryRouter } from 'react-router-dom';
import { useContacts } from '../auth/ContactsContext';
import { sendMessage, watchMessages } from '../auth/messages';
import { useMessageNotifications } from '../auth/MessageNotifications';
vi.mock('../auth/MessageNotifications', () => ({ useMessageNotifications: vi.fn() }));
vi.mock('../auth/ContactsContext', () => ({ useContacts: vi.fn() }));
vi.mock('../auth/messages', () => ({ sendMessage: vi.fn(), watchMessages: vi.fn() }));
const contact = { id: 'pair', clientId: 'client', photographerId: 'photo', status: 'accepted' };
let receive, unsubscribe;
beforeEach(() => {
  vi.clearAllMocks(); unsubscribe = vi.fn();
  useMessageNotifications.mockReturnValue({ unreadByContact: {}, markRead: vi.fn().mockResolvedValue(undefined) });
  useContacts.mockReturnValue({ user: { uid: 'client' }, requests: [contact] });
  watchMessages.mockImplementation((_id, callback) => { receive = callback; callback([]); return unsubscribe; });
  sendMessage.mockResolvedValue(undefined);
});
function workspace(role = 'client', peerId = 'photo') { return <MemoryRouter><ContactWorkspace role={role} peerId={peerId}><p>Profile information</p></ContactWorkspace></MemoryRouter>; }
test('contacted photographer opens on Photos and Profile remains accessible', () => {
  render(workspace());
  expect(screen.getByRole('tab', { name: 'Photos' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText('Coming soon')).toBeVisible(); expect(watchMessages).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: /upload/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'Profile' }));
  expect(screen.getByText('Profile information')).toBeVisible();
});
test('opening a contacted client defaults to Photos', () => {
  useContacts.mockReturnValue({ user: { uid: 'photo' }, requests: [contact] });
  render(workspace('photographer', 'client'));
  expect(screen.getByRole('tab', { name: 'Photos' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText('Coming soon')).toBeVisible();
});
test.each([['client', 'photo'], ['photographer', 'client']])('%s can send and receive within the accepted pair', async (role, peer) => {
  useContacts.mockReturnValue({ user: { uid: role === 'client' ? 'client' : 'photo' }, requests: [contact] });
  const view = render(workspace(role, peer)); fireEvent.click(screen.getByRole('tab', { name: 'Messages' }));
  expect(watchMessages).toHaveBeenCalledWith('pair', expect.any(Function), expect.any(Function));
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  await waitFor(() => expect(sendMessage).toHaveBeenCalledWith('pair', 'Hello there'));
  await waitFor(() => expect(screen.getByLabelText('Message')).toHaveValue(''));
  act(() => receive([{ id: 'm1', senderId: peer, text: 'Hello back' }]));
  expect(screen.getByText('Hello back')).toBeVisible();
  view.unmount(); expect(unsubscribe).toHaveBeenCalled();
});
test('pending or deleted contacts cannot open a conversation', () => {
  useContacts.mockReturnValue({ user: { uid: 'client' }, requests: [{ ...contact, status: 'pending' }] });
  render(workspace()); fireEvent.click(screen.getByRole('tab', { name: 'Messages' }));
  expect(screen.getByText(/Messaging becomes available/)).toBeVisible(); expect(watchMessages).not.toHaveBeenCalled();
});
test('failed sends preserve the draft for retry', async () => {
  sendMessage.mockRejectedValue(new Error('Connection lost'));
  render(workspace()); fireEvent.click(screen.getByRole('tab', { name: 'Messages' }));
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Keep this draft' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Connection lost');
  expect(screen.getByLabelText('Message')).toHaveValue('Keep this draft');
});
test('notification deep links open Messages and read only in a focused visible window', async () => {
  const markRead = vi.fn().mockResolvedValue(undefined);
  useMessageNotifications.mockReturnValue({ unreadByContact: { pair: 2 }, markRead });
  const focus = vi.spyOn(document, 'hasFocus').mockReturnValue(false);
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  render(<MemoryRouter initialEntries={['/client-dashboard?photographer=photo&tab=Messages']}><ContactWorkspace role="client" peerId="photo"><p>Profile</p></ContactWorkspace></MemoryRouter>);
  expect(screen.getByRole('tab', { name: 'Messages2' })).toHaveAttribute('aria-selected', 'true');
  expect(markRead).not.toHaveBeenCalled();
  focus.mockReturnValue(true); fireEvent(window, new Event('focus')); expect(markRead).not.toHaveBeenCalled();
  visibility.mockReturnValue('visible'); fireEvent(document, new Event('visibilitychange'));
  await waitFor(() => expect(markRead).toHaveBeenCalledWith('pair'));
  focus.mockRestore(); visibility.mockRestore();
});
