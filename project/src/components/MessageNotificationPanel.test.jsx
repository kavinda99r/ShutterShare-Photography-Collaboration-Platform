import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import NotificationPanel from './NotificationPanel';
import { useContacts } from '../auth/ContactsContext';
import { useMessageNotifications } from '../auth/MessageNotifications';
import { useNotificationDismissals } from '../auth/NotificationDismissals';
vi.mock('../auth/NotificationDismissals', () => ({ useNotificationDismissals: vi.fn(() => ({ dismiss: vi.fn().mockResolvedValue(undefined), error: '' })) }));
vi.mock('../auth/ContactsContext', () => ({ useContacts: vi.fn() }));
vi.mock('../auth/MessageNotifications', () => ({ useMessageNotifications: vi.fn() }));
function Location() { const location = useLocation(); return <output>{location.pathname}{location.search}</output>; }
test.each([['client', '/client-dashboard?photographer=photo&tab=Messages'], ['photographer', '/photographer-dashboard?client=client&tab=Messages']])('%s message notification navigates to the sender conversation', (role, url) => {
  const onNavigate = vi.fn();
  useContacts.mockReturnValue({ user: { uid: role, role }, notifications: [], unread: 0 });
  useMessageNotifications.mockReturnValue({ unread: 3, notifications: [{ id: 'pair', title: 'Sender Name', message: 'New message text', count: 3, time: { toDate: () => new Date(1000) }, url }], markAllRead: vi.fn() });
  render(<MemoryRouter><NotificationPanel onNavigate={onNavigate} /><Location /></MemoryRouter>);
  expect(screen.getByText('3 unread')).toBeVisible();
  fireEvent.click(screen.getByRole('link', { name: /Sender Name/ }));
  expect(screen.getByRole('status')).toHaveTextContent(url); expect(onNavigate).toHaveBeenCalled();
});
test('individual delete and clear all include contact and message notifications without deleting messages', async () => {
  const dismiss = vi.fn().mockResolvedValue(undefined);
  useNotificationDismissals.mockReturnValue({ dismiss, error: '' });
  const contact = { id: 'contact:sent', title: 'Contact request sent', message: 'Sent', time: { toMillis: () => 100 }, request: { photographerId: 'photo' } };
  const message = { id: 'message:pair', title: 'Photo Name', message: 'Hello', count: 1, time: { toDate: () => new Date(200), toMillis: () => 200 }, url: '/client-dashboard?photographer=photo&tab=Messages' };
  useContacts.mockReturnValue({ user: { uid: 'client', role: 'client' }, notifications: [contact], unread: 1 });
  useMessageNotifications.mockReturnValue({ unread: 1, notifications: [message] });
  render(<MemoryRouter><NotificationPanel /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Delete notification: Photo Name' }));
  expect(dismiss).toHaveBeenCalledWith([message]);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Clear all' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
  expect(dismiss).toHaveBeenLastCalledWith([contact, message]);
});
