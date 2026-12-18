import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import ContactsSidebar from './ContactsSidebar';
import { useContacts } from '../auth/ContactsContext';
import { removeContact } from '../auth/contacts';
vi.mock('../auth/ContactsContext', () => ({ useContacts: vi.fn() }));
vi.mock('../auth/contacts', async original => ({ ...await original(), removeContact: vi.fn() }));
const contact = { id: 'pair', clientId: 'client', photographerId: 'photo', clientName: 'Client Name', photographerName: 'Photo Name', clientEmail: 'client@example.com', photographerEmail: 'photo@example.com', status: 'accepted' };
beforeEach(() => { vi.clearAllMocks(); useContacts.mockReturnValue({ requests: [contact] }); removeContact.mockResolvedValue(undefined); });
test.each([['client', 'Photo Name'], ['photographer', 'Client Name']])('%s sees names only and must confirm contact removal', async (role, name) => {
  const view = render(<MemoryRouter><ContactsSidebar role={role} /></MemoryRouter>);
  expect(screen.queryByText(/@example.com/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: `Remove ${name} from contacts` }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Are you sure'); expect(removeContact).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(removeContact).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: `Remove ${name} from contacts` }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete connection', exact: true }));
  await waitFor(() => expect(removeContact).toHaveBeenCalledWith('pair'));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  useContacts.mockReturnValue({ requests: [] });
  view.rerender(<MemoryRouter><ContactsSidebar role={role} /></MemoryRouter>);
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});
test('failed removal keeps the contact and displays the failure inside the confirmation', async () => {
  removeContact.mockRejectedValue(new Error('Connection lost'));
  render(<MemoryRouter><ContactsSidebar role="client" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Remove Photo Name from contacts' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete connection', exact: true }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to finish deleting this connection'); expect(screen.getByRole('link')).toBeVisible();
});

