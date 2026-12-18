import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import PhotographerProfileEditor from '../components/PhotographerProfileEditor';
import Toasts from '../components/Toasts';
import { useAuth } from '../auth/AuthContext';
import { savePhotographerDetails, saveAvailability } from '../auth/photographerDetails';
vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../auth/photographerDetails', () => ({ savePhotographerDetails: vi.fn(), saveAvailability: vi.fn() }));
let refresh;
beforeEach(() => {
  vi.clearAllMocks(); refresh = vi.fn().mockResolvedValue(undefined);
  useAuth.mockReturnValue({ user: { uid: 'p1', displayName: 'Photographer', phone: '+94 77 123 4567', eventTypes: ['Weddings'], briefDescription: 'I capture your best moments.', detailedDescription: 'Wedding package: 8 hours.', isAvailable: false }, refresh });
  savePhotographerDetails.mockResolvedValue(undefined); saveAvailability.mockResolvedValue(undefined);
});
const show = () => render(<MemoryRouter><PhotographerProfileEditor /><Toasts /></MemoryRouter>);
test('loads specialties and package details without a phone field', () => {
  show(); expect(screen.queryByLabelText('Phone number')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Brief introduction')).toHaveValue('I capture your best moments.');
  expect(screen.getByLabelText('Packages and detailed description')).toHaveValue('Wedding package: 8 hours.');
  expect(screen.getByRole('button', { name: 'Remove Weddings' })).toBeVisible();
});
test('adds/removes custom event chips and saves edited details', async () => {
  show();
  fireEvent.change(screen.getByLabelText('Event types'), { target: { value: 'Product launch' } });
  fireEvent.keyDown(screen.getByLabelText('Event types'), { key: 'Enter' });
  expect(savePhotographerDetails).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Remove Weddings' }));
  fireEvent.submit(screen.getByRole('button', { name: 'Save details' }).closest('form'));
  expect(await screen.findByRole('status')).toHaveTextContent('details have been saved');
  expect(savePhotographerDetails).toHaveBeenCalledWith('p1', { eventTypes: ['Product launch'], briefDescription: 'I capture your best moments.', detailedDescription: 'Wedding package: 8 hours.' });
});
test('rejects duplicate tags without submitting the form', () => {
  show(); fireEvent.change(screen.getByLabelText('Event types'), { target: { value: 'weddings' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add', exact: true }));
  expect(screen.getByRole('alert')).toHaveTextContent('already added');
  expect(savePhotographerDetails).not.toHaveBeenCalled();
});
test('availability switch saves immediately', async () => {
  show(); const toggle = screen.getByRole('switch', { name: 'Available for bookings' });
  expect(toggle).toHaveAttribute('aria-checked', 'false'); fireEvent.click(toggle);
  await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'true'));
  expect(saveAvailability).toHaveBeenCalledWith('p1', true);
  expect(savePhotographerDetails).not.toHaveBeenCalled();
});
test('failed availability update keeps the prior status', async () => {
  saveAvailability.mockRejectedValueOnce(new Error('Network error')); show();
  fireEvent.click(screen.getByRole('switch'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save availability');
  expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
});
