import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import NotificationPanel from './NotificationPanel';
import ContactRequestButton from './ContactRequestButton';
import ContactsSidebar from './ContactsSidebar';
import Toasts from './Toasts';
import { useContacts } from '../auth/ContactsContext';
import { requestNotifications, respondToRequest, sendContactRequest, markNotificationsRead } from '../auth/contacts';
vi.mock('../auth/ContactsContext', () => ({ useContacts: vi.fn() }));
vi.mock('../auth/contacts', async importOriginal => ({ ...await importOriginal(), respondToRequest: vi.fn(), sendContactRequest: vi.fn(), markNotificationsRead: vi.fn() }));
const request = { id: 'r1', clientId: 'client', photographerId: 'photo', clientName: 'Client Name', clientEmail: 'client@example.com', photographerName: 'Photo Name', photographerEmail: 'photo@example.com', status: 'pending', createdAt: 1000, respondedAt: null };
function state(role, requests = [request]) {
  const user = { uid: role === 'client' ? 'client' : 'photo', role };
  useContacts.mockReturnValue({ user, requests, notifications: requestNotifications(requests, user), unread: 1, loading: false, error: '', readError: '', retry: vi.fn() });
}
beforeEach(() => { vi.clearAllMocks(); respondToRequest.mockResolvedValue(undefined); sendContactRequest.mockResolvedValue(undefined); markNotificationsRead.mockResolvedValue(undefined); });
function panel() { return <MemoryRouter><NotificationPanel /><ContactsSidebar role="photographer" /><Toasts /></MemoryRouter>; }
test.each([['Accept', 'Confirm accept', 'accepted'], ['Decline', 'Confirm decline', 'declined']])('%s requires confirmation before any request write', async (action, confirm, decision) => {
  state('photographer'); const view = render(panel());
  fireEvent.click(screen.getByRole('button', { name: action, exact: true }));
  expect(await screen.findByRole('dialog')).toBeVisible(); expect(respondToRequest).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(respondToRequest).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: action, exact: true }));
  fireEvent.click(screen.getByRole('button', { name: confirm }));
  await waitFor(() => expect(respondToRequest).toHaveBeenCalledWith('r1', decision));
  const updated = { ...request, status: decision, respondedAt: 2000 };
  state('photographer', [updated]); view.rerender(panel());
  if (decision === 'accepted') expect(screen.getByRole('link', { name: /Client Name/ })).toHaveAttribute('href', '/photographer-dashboard?client=client');
  else expect(screen.queryByRole('link', { name: /Client Name/ })).not.toBeInTheDocument();
});
test('a client sends to the selected photographer and contacts appear only after acceptance', async () => {
  state('client', []);
  const content = () => <MemoryRouter><ContactRequestButton photographer={{ id: 'photo', displayName: 'Photo Name' }} /><ContactsSidebar role="client" /><Toasts /></MemoryRouter>;
  const view = render(content());
  fireEvent.click(screen.getByRole('button', { name: 'Contact photographer' }));
  expect(sendContactRequest).toHaveBeenCalledWith('photo');
  expect(await screen.findByRole('button', { name: 'Request pending' })).toBeDisabled();
  expect(screen.queryByRole('link', { name: /Photo Name/ })).not.toBeInTheDocument();
  state('client', [{ ...request, status: 'accepted', respondedAt: 2000 }]); view.rerender(content());
  expect(screen.queryByRole('button', { name: 'Contacted photographer' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Photo Name/ })).toHaveAttribute('href', '/client-dashboard?photographer=photo');
});
test('failed/stale decisions show an error and do not create contacts', async () => {
  state('photographer'); respondToRequest.mockRejectedValueOnce(new Error('This request has already been answered.'));
  render(panel()); fireEvent.click(screen.getByRole('button', { name: 'Accept', exact: true }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm accept' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('already been answered');
  expect(screen.queryByRole('link', { name: /Client Name/ })).not.toBeInTheDocument();
});
test('notification read action writes only the current account cursor', async () => {
  state('client'); render(<MemoryRouter><NotificationPanel /><Toasts /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Mark all read' }));
  await waitFor(() => expect(markNotificationsRead).toHaveBeenCalledWith('client', 1000));
  expect(screen.getByText(/Your request to Photo Name/)).toBeVisible();
});

