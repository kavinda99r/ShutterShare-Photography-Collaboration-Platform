import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import MessageToasts from './MessageToasts';
import Toasts, { clearToasts } from './Toasts';
import { useMessageNotifications } from '../auth/MessageNotifications';
vi.mock('../auth/MessageNotifications', () => ({ useMessageNotifications: vi.fn() }));
const message = (id, text = id) => ({ id, text, createdAt: { toMillis: () => Number(id) || 1 } });
let delivery;
function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}{location.search}</output>; }
function tree(url = '/profile') { return <MemoryRouter initialEntries={[url]}><MessageToasts /><Toasts /><Location /></MemoryRouter>; }
function state(messages, uid = 'client') { useMessageNotifications.mockReturnValue({ uid, deliveries: [{ ...delivery, messages }] }); }
beforeEach(() => {
  clearToasts(); vi.clearAllMocks();
  vi.spyOn(document, 'hasFocus').mockReturnValue(true);
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  delivery = { contactId: 'pair', peerId: 'photo', role: 'client', name: 'Photo Name' };
});
afterEach(() => { vi.restoreAllMocks(); clearToasts(); });
test.each([['client', 'photo', '/client-dashboard?photographer=photo&tab=Messages'], ['photographer', 'client', '/photographer-dashboard?client=client&tab=Messages']])('%s gets clickable sender and preview only for new incoming messages', (role, peerId, destination) => {
  delivery = { ...delivery, role, peerId, name: 'Sender Name' };
  state([message('1', 'Existing history')]); const view = render(tree());
  expect(screen.queryByText('Existing history')).not.toBeInTheDocument();
  state([message('1'), message('2', 'New photo discussion')]); view.rerender(tree());
  expect(screen.getByText('Sender Name')).toBeVisible(); expect(screen.getByText('New photo discussion')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /Open messages/ }));
  expect(screen.getByTestId('location')).toHaveTextContent(destination);
  expect(screen.queryByText('New photo discussion')).not.toBeInTheDocument();
  view.rerender(tree()); expect(screen.queryByText('New photo discussion')).not.toBeInTheDocument();
});
test('suppresses toast while viewing the same conversation, but shows it for a hidden window', () => {
  state([]); const view = render(tree('/client-dashboard?photographer=photo&tab=Messages'));
  state([message('1', 'Already viewing')]); view.rerender(tree());
  expect(screen.queryByText('Already viewing')).not.toBeInTheDocument();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  state([message('1'), message('2', 'While away')]); view.rerender(tree());
  expect(screen.getByText('While away')).toBeVisible();
});
test('messages from another contact still toast and account change clears message toasts', () => {
  state([]); const view = render(tree('/client-dashboard?photographer=another&tab=Messages'));
  state([message('1', 'Other conversation')]); view.rerender(tree());
  expect(screen.getByText('Other conversation')).toBeVisible();
  state([], 'new-account'); view.rerender(tree()); expect(screen.queryByText('Other conversation')).not.toBeInTheDocument();
});
