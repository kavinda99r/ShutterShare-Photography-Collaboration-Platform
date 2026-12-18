import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/AuthField';
import { getClientAuth } from '../auth/firebase';

import { dashboardPath, useAuth } from '../auth/AuthContext';

export default function Login() {
  const { user, refresh, error: sessionError } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true); setError('');
    let auth;
    try {
      auth = getClientAuth();
      await signInWithEmailAndPassword(auth, data.get('email').trim(), data.get('password'));
      await refresh();
    } catch (failure) {
      setError(failure.code?.startsWith('auth/') ? 'Unable to log in. Check your email and password, or try again later.' : failure.message);
    } finally {
      setBusy(false);
    }
  }
  if (user) return <Navigate to={dashboardPath(user.role)} replace />;
  return <AuthLayout title="Welcome back." description="A fresh perspective on your creative workspace.">
    <form className="" onSubmit={submit} aria-busy={busy}>
      <AuthField id="email" label="Email Address" icon="bi-envelope" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} disabled={busy} />
      <AuthField id="password" label="Password" icon="bi-lock" type="password" placeholder="Enter your password" autoComplete="current-password" maxLength={128} disabled={busy} />
      {(error || sessionError) && <p className="my-4 text-sm leading-7 text-red-700" role="alert">{error || sessionError}</p>}
      <Link className="my-4 block w-fit text-sm text-blue-600 hover:underline" to="/forgot-password">Forgot password?</Link>
      <button className="block w-full rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
    </form>
  </AuthLayout>;
}
