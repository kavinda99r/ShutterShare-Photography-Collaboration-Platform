import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App.jsx';
const state = vi.hoisted(() => ({ auth: { currentUser: null }, listener: null }));
vi.mock('./auth/contacts', () => ({ watchRequests: vi.fn((_user, callback) => { queueMicrotask(() => callback([])); return () => {}; }), watchNotificationRead: vi.fn((_uid, callback) => { queueMicrotask(() => callback(null)); return () => {}; }), requestNotifications: () => [], millis: () => 0, redactContactRequests: vi.fn() }));
vi.mock('./auth/firebase', () => ({ getClientAuth: () => state.auth }));
vi.mock('./auth/profile', () => ({ loadProfile: vi.fn(), createProfile: vi.fn() }));
vi.mock('./auth/photographers', () => ({ watchPhotographers: vi.fn(callback => { queueMicrotask(() => callback([])); return () => {}; }), watchPhotographer: vi.fn((_id, callback) => { queueMicrotask(() => callback(null)); return () => {}; }) }));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth, listener) => { state.listener = listener; queueMicrotask(() => listener(state.auth.currentUser)); return () => {}; }),
  reload: vi.fn().mockResolvedValue(undefined),
  signInWithEmailAndPassword: vi.fn(), createUserWithEmailAndPassword: vi.fn(),
  sendPasswordResetEmail: vi.fn().mockResolvedValue(undefined), deleteUser: vi.fn().mockResolvedValue(undefined),
  signOut: vi.fn(async () => { state.auth.currentUser = null; await state.listener?.(null); }),
}));
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser } from 'firebase/auth';
import { loadProfile, createProfile } from './auth/profile';
vi.mock('./auth/account', () => ({ changePassword: vi.fn(), deleteAccount: vi.fn(), accountError: error => error.message }));
import { changePassword, deleteAccount } from './auth/account';
const account = { uid: 'u1', email: 'user@example.com', emailVerified: true };
beforeEach(() => {
  vi.clearAllMocks(); state.auth.currentUser = null; state.listener = null;
  window.history.replaceState({}, '', '/');
  loadProfile.mockResolvedValue({ ...account, displayName: 'Test User', role: 'client' });
  createProfile.mockResolvedValue(undefined);
  signInWithEmailAndPassword.mockImplementation(async () => { state.auth.currentUser = account; return { user: account }; });
  createUserWithEmailAndPassword.mockImplementation(async () => { state.auth.currentUser = { ...account, emailVerified: false }; return { user: state.auth.currentUser }; });
});
test('renders home', async () => {
  render(<App />);
  expect(await screen.findByRole('link', { name: /explore the workspace/i })).toBeVisible();
  await waitFor(() => expect(state.listener).toBeTruthy());
});
test.each(['/client-dashboard', '/photographer-dashboard'])('requires login for %s', async path => {
  window.history.replaceState({}, '', path); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  expect(window.location.pathname).toBe('/login');
});
test.each(['client', 'photographer'])('restores %s and blocks the other dashboard', async role => {
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role });
  window.history.replaceState({}, '', role === 'client' ? '/photographer-dashboard' : '/client-dashboard');
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe(`/${role}-dashboard`));
  expect(await screen.findByRole('link', { name: 'Your profile' })).toBeVisible();
});
function fillLogin() {
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: account.email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPassword123!' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Log in' }).closest('form'));
}
test.each(['client', 'photographer'])('logs in %s directly with Firebase', async role => {
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role });
  window.history.replaceState({}, '', '/login'); render(<App />);
  await act(async () => {});
  fillLogin();
  await waitFor(() => expect(window.location.pathname).toBe(`/${role}-dashboard`));
  expect(signOut).not.toHaveBeenCalled();
});
test('unverified accounts can log in without verification', async () => {
  signInWithEmailAndPassword.mockImplementation(async () => {
    const unverified = { ...account, emailVerified: false };
    state.auth.currentUser = unverified; return { user: unverified };
  });
  window.history.replaceState({}, '', '/login'); render(<App />);
  await act(async () => {}); fillLogin();
  await waitFor(() => expect(window.location.pathname).toBe('/client-dashboard'));
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  expect(signOut).not.toHaveBeenCalled();
});
function fillSignup(role) {
  fireEvent.click(screen.getByLabelText(role === 'client' ? 'Client' : 'Photographer'));
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'Test User' } });
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: account.email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPassword123!' } });
  fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'StrongPassword123!' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Create account' }).closest('form'));
}
test.each(['client', 'photographer'])('creates %s profile and opens its dashboard without verification', async role => {
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role });
  window.history.replaceState({}, '', '/signup'); render(<App />);
  await act(async () => {}); fillSignup(role);
  await waitFor(() => expect(window.location.pathname).toBe(`/${role}-dashboard`));
  expect(createProfile).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1' }), 'Test User', role);
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();
});
test('failed profile creation rolls back the new auth account', async () => {
  createProfile.mockRejectedValueOnce(new Error('Profile could not be saved.'));
  window.history.replaceState({}, '', '/signup'); render(<App />);
  await act(async () => {}); fillSignup('client');
  expect(await screen.findByRole('alert')).toHaveTextContent('Profile could not be saved');
  expect(deleteUser).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1' }));
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();
});
test('missing profile fails closed', async () => {
  state.auth.currentUser = account; loadProfile.mockRejectedValueOnce(new Error('Your account role is missing.'));
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('role is missing');
  expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
});
test('logout removes dashboard access', async () => {
  state.auth.currentUser = account;
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  fireEvent.click(await screen.findByRole('link', { name: 'Your profile' }));
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm logout' }));
  expect(await screen.findByRole('link', { name: /explore the workspace/i })).toBeVisible();
  expect(window.location.pathname).toBe('/');
  expect(signOut).toHaveBeenCalledWith(state.auth);
});


test('password visibility toggles without submitting or losing its value', async () => {
  window.history.replaceState({}, '', '/login'); render(<App />);
  await act(async () => {});
  const password = screen.getByLabelText('Password');
  fireEvent.change(password, { target: { value: 'MySecret123!' } });
  expect(password).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(password).toHaveAttribute('type', 'text');
  expect(password).toHaveValue('MySecret123!');
  fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
  expect(password).toHaveAttribute('type', 'password');
  expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
});
test('signup password fields have independent visibility controls', async () => {
  window.history.replaceState({}, '', '/signup'); render(<App />);
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Show confirm password' }));
  expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'text');
  expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
});
test.each(['success', 'unknown-email'])('forgot password sends a reset link with a generic response: %s', async result => {
  if (result === 'unknown-email') sendPasswordResetEmail.mockRejectedValueOnce({ code: 'auth/user-not-found' });
  window.history.replaceState({}, '', '/login'); render(<App />);
  await act(async () => {});
  fireEvent.click(screen.getByRole('link', { name: 'Forgot password?' }));
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: account.email } });
  fireEvent.submit(screen.getByRole('button', { name: 'Send reset link' }).closest('form'));
  expect(await screen.findByRole('status')).toHaveTextContent('If an account exists');
  expect(sendPasswordResetEmail).toHaveBeenCalledWith(state.auth, account.email);
});
test('password reset failure offers retry', async () => {
  sendPasswordResetEmail.mockRejectedValueOnce({ code: 'auth/too-many-requests' });
  window.history.replaceState({}, '', '/forgot-password'); render(<App />);
  await act(async () => {});
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: account.email } });
  fireEvent.submit(screen.getByRole('button', { name: 'Send reset link' }).closest('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('try again later');
  expect(screen.getByRole('button', { name: 'Send reset link' })).toBeEnabled();
});

test.each(['client', 'photographer'])('signed-in %s cannot return to guest pages, including browser history navigation', async role => {
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role });
  window.history.replaceState({}, '', '/');
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe(`/${role}-dashboard`));
  for (const path of ['/login', '/signup', '/forgot-password', '/', '/unknown']) {
    await act(async () => {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await waitFor(() => expect(window.location.pathname).toBe(`/${role}-dashboard`));
    expect(screen.getByRole('heading', { name: role === 'client' ? 'Photographers' : 'Photographer dashboard' })).toBeVisible();
  }
});

test('logout failure keeps the user on their profile', async () => {
  state.auth.currentUser = account;
  signOut.mockRejectedValueOnce(new Error('Network failure'));
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  fireEvent.click(await screen.findByRole('link', { name: 'Your profile' }));
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm logout' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to log out');
  expect(window.location.pathname).toBe('/profile');
});


test('dashboard keeps its state when returning from another tab', async () => {
  state.auth.currentUser = account;
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Photographers' })).toBeVisible();
  const calls = loadProfile.mock.calls.length;
  fireEvent(window, new Event('focus'));
  fireEvent(document, new Event('visibilitychange'));
  expect(loadProfile).toHaveBeenCalledTimes(calls);
  expect(screen.queryByText('Checking your session…')).not.toBeInTheDocument();
});
test('profile shows the actual account details from the dashboard icon', async () => {
  state.auth.currentUser = account;
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  fireEvent.click(await screen.findByRole('link', { name: 'Your profile' }));
  expect(await screen.findByRole('heading', { name: 'Your profile' })).toBeVisible();
  expect(screen.getByText(account.email)).toBeVisible();
  expect(screen.getByLabelText('Name')).toHaveValue('Test User');
});
test('profile changes password after confirmation matches', async () => {
  state.auth.currentUser = account; changePassword.mockResolvedValue(undefined);
  window.history.replaceState({}, '', '/profile'); render(<App />);
  await screen.findByRole('heading', { name: 'Your profile' });
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  fireEvent.click(screen.getByRole('button', { name: 'Password & security' }));
  fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'OldPassword123!' } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123!' } });
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'NewPassword123!' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Change password' }).closest('form'));
  expect(await screen.findByRole('status')).toHaveTextContent('password has been changed');
  expect(changePassword).toHaveBeenCalledWith('OldPassword123!', 'NewPassword123!');
});
test('account deletion requires an explicit confirmation and returns home', async () => {
  state.auth.currentUser = account; deleteAccount.mockResolvedValue(undefined);
  window.history.replaceState({}, '', '/profile'); render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Password & security' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
  fireEvent.change(screen.getByLabelText('Password to delete account'), { target: { value: 'OldPassword123!' } });
  const form = screen.getByRole('button', { name: 'Permanently delete account' }).closest('form');
  fireEvent.submit(form);
  expect(await screen.findByRole('alert')).toHaveTextContent('Type DELETE');
  expect(deleteAccount).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value: 'DELETE' } });
  fireEvent.submit(form);
  expect(await screen.findByRole('link', { name: /explore the workspace/i })).toBeVisible();
  expect(deleteAccount).toHaveBeenCalledWith('OldPassword123!');
  expect(window.location.pathname).toBe('/');
});

test('partially deleted accounts resume deletion on the profile page', async () => {
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: '', role: 'client', deletionPending: true });
  window.history.replaceState({}, '', '/client-dashboard'); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Your profile' })).toBeVisible();
  expect(window.location.pathname).toBe('/profile');
  expect(screen.getByRole('status')).toHaveTextContent('deletion did not finish');
  expect(screen.getByRole('button', { name: 'Permanently delete account' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Change password' })).not.toBeInTheDocument();
});

test('failed password changes keep the form available with an error', async () => {
  state.auth.currentUser = account;
  changePassword.mockRejectedValueOnce(new Error('Your current password is incorrect.'));
  window.history.replaceState({}, '', '/profile'); render(<App />);
  await screen.findByRole('heading', { name: 'Your profile' });
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  fireEvent.click(screen.getByRole('button', { name: 'Password & security' }));
  fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'WrongPassword123!' } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123!' } });
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'NewPassword123!' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Change password' }).closest('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('current password is incorrect');
  expect(screen.getByRole('button', { name: 'Change password' })).toBeEnabled();
});

test('photographer edits listing details from profile, not dashboard', async () => {
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role: 'photographer' });
  window.history.replaceState({}, '', '/photographer-dashboard'); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Photographer dashboard' })).toBeVisible();
  expect(screen.queryByLabelText('Phone number')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Your profile' }));
  expect(await screen.findByLabelText('Phone number')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Photography profile' }));
  expect(screen.getByLabelText('Brief introduction')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  fireEvent.click(screen.getByRole('button', { name: 'Password & security' }));
  expect(screen.getByLabelText('Current password')).toBeVisible();
  expect(screen.getByLabelText('Phone number')).not.toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Photography profile' }));
  expect(screen.getByLabelText('Brief introduction')).toBeVisible();
});
test('photographer detail URLs require login and enforce the client role', async () => {
  window.history.replaceState({}, '', '/photographers/p1');
  const view = render(<App />);
  expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  view.unmount();
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role: 'photographer' });
  window.history.replaceState({}, '', '/photographers/p1'); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Photographer dashboard' })).toBeVisible();
  expect(window.location.pathname).toBe('/photographer-dashboard');
});

test('profile sidebar rows select one content section and preserve drafts', async () => {
  state.auth.currentUser = account;
  window.history.replaceState({}, '', '/profile'); render(<App />);
  expect(await screen.findByRole('heading', { name: 'Account details' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  fireEvent.click(screen.getByRole('button', { name: 'Password & security' }));
  expect(screen.getByRole('heading', { name: 'Change password' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Account details' })).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'DraftPassword123!' } });
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  expect(screen.getByRole('heading', { name: 'Account details' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Account details' }));
  fireEvent.click(screen.getByRole('button', { name: 'Password & security' }));
  expect(screen.getByLabelText('New password')).toHaveValue('DraftPassword123!');
});

test('photographer sidebar contains only plain account, photography and logout actions', async () => {
  state.auth.currentUser = account;
  loadProfile.mockResolvedValue({ ...account, displayName: 'User', role: 'photographer' });
  window.history.replaceState({}, '', '/profile'); render(<App />);
  await screen.findByRole('heading', { name: 'Account details' });
  const sidebar = screen.getByRole('navigation', { name: 'Profile sections' });
  expect(Array.from(sidebar.querySelectorAll('button')).map(button => button.textContent)).toEqual(['Account details', 'Photography profile', 'Password & security', 'Log out']);
  expect(sidebar.querySelector('i')).toBeNull();
});
