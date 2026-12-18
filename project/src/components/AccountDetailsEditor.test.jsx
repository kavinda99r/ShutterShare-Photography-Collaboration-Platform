import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import AccountDetailsEditor from './AccountDetailsEditor';
import Toasts from './Toasts';
import { useAuth } from '../auth/AuthContext';
import { saveAccountDetails } from '../auth/accountDetails';
vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../auth/accountDetails', () => ({ saveAccountDetails: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ user: { uid: 'u1', displayName: 'Original Name', email: 'user@example.com', role: 'photographer', phone: '+94 77 123 4567' }, refresh: vi.fn().mockResolvedValue(undefined) });
  saveAccountDetails.mockResolvedValue(undefined);
});
test('shows editable name/phone and read-only email/account type', async () => {
  render(<><AccountDetailsEditor /><Toasts /></>);
  expect(screen.getByLabelText('Name')).toHaveValue('Original Name');
  expect(screen.getByLabelText('Name')).not.toHaveAttribute('readonly');
  expect(screen.getByLabelText('Phone number')).not.toHaveAttribute('readonly');
  expect(screen.getByLabelText('Phone number')).toHaveValue('+94 77 123 4567');
  expect(screen.getByText('user@example.com')).toBeVisible();
  expect(screen.getByText('Photographer')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New Name' } });
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+94 77 555 5555' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Save Changes' }).closest('form'));
  expect(await screen.findByRole('status')).toHaveTextContent('details have been saved');
  expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  expect(screen.getByLabelText('Name')).not.toHaveAttribute('readonly');
  expect(screen.getByLabelText('Phone number')).not.toHaveAttribute('readonly');
  expect(saveAccountDetails).toHaveBeenCalledWith('u1', { displayName: 'New Name', phone: '+94 77 555 5555' });
});

test('save is enabled for phone-only edits and disabled when edits are reverted', () => {
  render(<AccountDetailsEditor />);
  const button = screen.getByRole('button', { name: 'Save Changes' });
  expect(button).toBeDisabled();
  fireEvent.submit(button.closest('form'));
  expect(saveAccountDetails).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+94 77 555 5555' } });
  expect(button).toBeEnabled();
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+94 77 123 4567' } });
  expect(button).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Original Name  ' } });
  expect(button).toBeDisabled();
});
test('save failures leave entered details available for retry', async () => {
  saveAccountDetails.mockRejectedValueOnce(new Error('Unable to save details.'));
  render(<><AccountDetailsEditor /><Toasts /></>);
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Unsaved Name' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Save Changes' }).closest('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save');
  expect(screen.getByLabelText('Name')).toHaveValue('Unsaved Name');
  expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
});

test('direct editing and blur preserve drafts without saving', async () => {
  render(<><AccountDetailsEditor /><Toasts /></>);
  const name = screen.getByLabelText('Name');
  const phone = screen.getByLabelText('Phone number');
  expect(name).not.toHaveAttribute('readonly');
  fireEvent.change(name, { target: { value: 'Unsaved Name' } });
  fireEvent.keyDown(name, { key: 'Enter' });
  expect(saveAccountDetails).not.toHaveBeenCalled();
  fireEvent.blur(name);
  expect(name).not.toHaveAttribute('readonly');
  expect(name).toHaveValue('Unsaved Name');
  fireEvent.change(phone, { target: { value: '+94 77 999 9999' } });
  fireEvent.blur(phone);
  expect(phone).not.toHaveAttribute('readonly');
  expect(phone).toHaveValue('+94 77 999 9999');
  expect(saveAccountDetails).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  expect(await screen.findByRole('status')).toHaveTextContent('details have been saved');
  expect(saveAccountDetails).toHaveBeenCalledWith('u1', { displayName: 'Unsaved Name', phone: '+94 77 999 9999' });
});
