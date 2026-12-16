import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import PhotographerDetails from './PhotographerDetails';
import { watchPhotographer } from '../auth/photographers';
vi.mock('../auth/photographers', () => ({ watchPhotographer: vi.fn() }));
const person = { id: 'p1', displayName: 'Alex Jay', email: 'alex@example.com', phone: '+94 77 123 4567', eventTypes: ['Weddings', 'Portraits'], isAvailable: true, briefDescription: 'I photograph your best moments.', detailedDescription: 'Wedding package: 8 hours\nIncludes an online gallery.' };
let stop;
beforeEach(() => { vi.clearAllMocks(); stop = vi.fn(); watchPhotographer.mockImplementation((_id, callback) => { queueMicrotask(() => callback(person)); return stop; }); });
function show() {
  return render(<MemoryRouter initialEntries={['/photographers/p1']}><Routes><Route path="/photographers/:photographerId" element={<PhotographerDetails />} /><Route path="/client-dashboard" element={<h1>Client dashboard</h1>} /></Routes></MemoryRouter>);
}
test('direct details URL loads the selected account and displays all requested fields', async () => {
  show(); expect(await screen.findByRole('heading', { name: 'Alex Jay' })).toBeVisible();
  for (const text of [person.email, person.phone, 'Weddings', 'Portraits', 'Available', person.briefDescription]) expect(screen.getByText(text, { exact: true })).toBeVisible();
  expect(screen.getByText(/Wedding package: 8 hours/)).toHaveTextContent('Includes an online gallery.');
  expect(watchPhotographer).toHaveBeenCalledWith('p1', expect.any(Function), expect.any(Function));
});
test('back option returns to client dashboard', async () => {
  show(); await screen.findByRole('heading', { name: 'Alex Jay' });
  fireEvent.click(screen.getByRole('link', { name: /back to dashboard/i }));
  expect(screen.getByRole('heading', { name: 'Client dashboard' })).toBeVisible();
  expect(stop).toHaveBeenCalled();
});
test('missing or deleted accounts show an unavailable state', async () => {
  watchPhotographer.mockImplementation((_id, callback) => { queueMicrotask(() => callback(null)); return stop; });
  show(); expect(await screen.findByRole('heading', { name: 'Photographer unavailable' })).toBeVisible();
  expect(screen.queryByText(person.email)).not.toBeInTheDocument();
});
test('permission failure shows no profile data and supports retry', async () => {
  watchPhotographer.mockImplementation((_id, _callback, fail) => { queueMicrotask(() => fail({ code: 'permission-denied' })); return stop; });
  show(); expect(await screen.findByRole('alert')).toHaveTextContent('do not have access');
  expect(screen.queryByText(person.email)).not.toBeInTheDocument();
  watchPhotographer.mockImplementation((_id, callback) => { queueMicrotask(() => callback(person)); return stop; });
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText(person.email)).toBeVisible();
});
test('availability updates live without a page reload', async () => {
  let update;
  watchPhotographer.mockImplementation((_id, callback) => { update = callback; return stop; });
  show(); await act(async () => update(person));
  expect(screen.getByText('Available', { exact: true })).toBeVisible();
  await act(async () => update({ ...person, isAvailable: false }));
  expect(screen.getByText('Not available', { exact: true })).toBeVisible();
  fireEvent(window, new Event('focus')); expect(watchPhotographer).toHaveBeenCalledTimes(1);
});
test('optional profile details have clear empty states', async () => {
  watchPhotographer.mockImplementation((_id, callback) => { queueMicrotask(() => callback({ ...person, phone: '', email: '', eventTypes: [], briefDescription: '', detailedDescription: '' })); return stop; });
  show(); await screen.findByRole('heading', { name: 'Alex Jay' });
  expect(screen.getAllByText('Not provided')).toHaveLength(2);
  expect(screen.getByText('No package details added yet.')).toBeVisible();
});
