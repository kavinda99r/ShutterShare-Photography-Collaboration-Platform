import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import LogoutButton from './LogoutButton';
import { useAuth } from '../auth/AuthContext';
vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }));
let logout;
beforeEach(() => { vi.clearAllMocks(); logout = vi.fn().mockResolvedValue(undefined); useAuth.mockReturnValue({ logout }); });
test('logout needs confirmation and cancellation preserves the session', async () => {
  render(<LogoutButton />);
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByRole('dialog', { name: 'Log out?' })).toBeVisible();
  expect(logout).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(logout).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm logout' }));
  expect(logout).toHaveBeenCalledTimes(1);
});
test('Escape cancels confirmation without logging out', async () => {
  render(<LogoutButton />);
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  const dialog = await screen.findByRole('dialog');
  fireEvent(dialog, new Event('cancel', { bubbles: false, cancelable: true }));
  expect(logout).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
