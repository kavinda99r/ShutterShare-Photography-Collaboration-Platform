import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import ClientDashboard from './ClientDashboard';
import { watchPhotographer, watchPhotographers } from '../auth/photographers';
vi.mock('../auth/photographers', () => ({ watchPhotographers: vi.fn(), watchPhotographer: vi.fn() }));
const people = [
  { id: '1', displayName: 'Alex Jay', email: 'alex@example.com', eventTypes: ['Weddings', 'Portraits'], isAvailable: true },
  { id: '2', displayName: 'Maya Silva', email: 'studio@example.com', eventTypes: ['Corporate'], isAvailable: false },
  { id: '3', displayName: 'Older Account', email: '' },
];
let unsubscribe;
beforeEach(() => {
  vi.clearAllMocks(); unsubscribe = vi.fn();
  watchPhotographers.mockImplementation(callback => { queueMicrotask(() => callback(people)); return unsubscribe; });
  watchPhotographer.mockImplementation((_id, callback) => { queueMicrotask(() => callback({ ...people[0], phone: '123456789', briefDescription: 'A photographer.', detailedDescription: 'Package details.' })); return () => {}; });
});
const show = () => render(<MemoryRouter><ClientDashboard /></MemoryRouter>);
test('cards show names, separated event types and availability without contact details', async () => {
  show();
  expect(await screen.findByRole('heading', { name: 'Alex Jay' })).toBeVisible();
  expect(screen.queryByText('alex@example.com')).not.toBeInTheDocument();
  expect(screen.getByText('Weddings | Portraits')).toBeVisible();
  expect(screen.getByText('Available', { exact: true })).toBeVisible();
  expect(screen.getByText('No event types added')).toBeVisible();
  expect(screen.getByRole('link', { name: "View Alex Jay's details" })).toHaveAttribute('href', '/?photographer=1');
});
test.each(['  ALEX  ', 'STUDIO@EXAMPLE'])('searches name or email without case sensitivity: %s', async query => {
  show(); await screen.findByRole('heading', { name: 'Alex Jay' });
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: query } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('article')).toHaveTextContent(query.trim().startsWith('ALEX') ? 'Alex Jay' : 'Maya Silva');
});
test('supports empty search results and clearing search', async () => {
  show(); await screen.findByRole('heading', { name: 'Alex Jay' });
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'missing' } });
  expect(screen.getByRole('heading', { name: 'No matching photographers' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getAllByRole('article')).toHaveLength(3);
});
test('renders an empty database without sample data', async () => {
  watchPhotographers.mockImplementation(callback => { queueMicrotask(() => callback([])); return unsubscribe; });
  show(); expect(await screen.findByRole('heading', { name: 'No photographers yet' })).toBeVisible();
});
test('live updates appear without another tab-focus reload and cleanup unsubscribes', async () => {
  let update;
  watchPhotographers.mockImplementation(callback => { update = callback; return unsubscribe; });
  const view = show();
  await act(async () => update(people));
  expect(screen.getAllByRole('article')).toHaveLength(3);
  await act(async () => update(people.slice(0, 1)));
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent(window, new Event('focus')); expect(watchPhotographers).toHaveBeenCalledTimes(1);
  view.unmount(); expect(unsubscribe).toHaveBeenCalled();
});
test('shows permission errors and allows retry', async () => {
  watchPhotographers.mockImplementation((_callback, error) => { queueMicrotask(() => error({ code: 'permission-denied' })); return unsubscribe; });
  show(); expect(await screen.findByRole('alert')).toHaveTextContent('directory access');
  watchPhotographers.mockImplementation(callback => { queueMicrotask(() => callback(people)); return unsubscribe; });
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('heading', { name: 'Alex Jay' })).toBeVisible();
});

test('card details open in the right column, keeping contacts and the search draft', async () => {
  show(); await screen.findByRole('heading', { name: 'Alex Jay' });
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Alex' } });
  fireEvent.click(screen.getByRole('link', { name: "View Alex Jay's details" }));
  expect(await screen.findByText('Package details.')).toBeVisible();
  expect(screen.getByRole('complementary', { name: 'Contacted photographers' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Close contact' }));
  expect(screen.getByRole('searchbox')).toHaveValue('Alex');
  expect(screen.getAllByRole('article')).toHaveLength(1);
});
