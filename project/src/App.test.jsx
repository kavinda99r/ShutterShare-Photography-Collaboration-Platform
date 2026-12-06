import { fireEvent, render, screen } from '@testing-library/react';
import App from './App.jsx';
beforeEach(() => window.history.replaceState({}, '', '/'));
test('renders the home page', async () => {
  render(<App />);
  expect(await screen.findByRole('link', {
    name: /explore the workspace/i
  })).toBeInTheDocument();
});

test('opens login from the simplified header', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: 'Log in' }));
  expect(window.location.pathname).toBe('/login');
  expect(screen.getByLabelText(/Email Address/)).toBeDisabled();
});

test('opens the client preview from the home page', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: /explore the workspace/i }));
  expect(window.location.pathname).toBe('/client-dashboard');
  expect(screen.getByText(/UI preview only/)).toBeInTheDocument();
});
test.each(['/client-dashboard', '/photographer-dashboard'])('opens %s as a UI preview', path => {
  window.history.replaceState({}, '', path);
  render(<App />);
  expect(screen.getByText(/UI preview only/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Update Profile' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Upload Profile Picture' })).toBeDisabled();
  expect(window.location.pathname).toBe(path);
});

test.each(['/login', '/signup'])('disables account actions on %s', path => {
  window.history.replaceState({}, '', path);
  render(<App />);
  expect(screen.getByLabelText(/Email Address/)).toBeDisabled();
  expect(screen.getByLabelText(/Password/)).toBeDisabled();
  expect(document.querySelector('button[type="submit"]')).toBeDisabled();
  expect(screen.getByRole('link', { name: 'Preview client dashboard' })).toHaveAttribute('href', '/client-dashboard');
});

test.each([
  ['/login', 'Create an account', '/signup', 'Create your account.'],
  ['/signup', 'Log in', '/login', 'Welcome back.'],
])('switches account pages from %s', (path, link, destination, heading) => {
  window.history.replaceState({}, '', path);
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: link }));
  expect(window.location.pathname).toBe(destination);
  expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
});

test('keeps dashboard notification popovers available for preview', () => {
  window.history.replaceState({}, '', '/client-dashboard');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
  expect(screen.getByText('No notifications')).toBeVisible();
});
