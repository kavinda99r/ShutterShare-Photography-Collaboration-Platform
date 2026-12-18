import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/AuthField';
import { getClientAuth } from '../auth/firebase';

export default function ForgotPassword() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get('email').trim();
    setBusy(true); setError(''); setSent(false);
    try {
      await sendPasswordResetEmail(getClientAuth(), email);
      setSent(true);
    } catch (failure) {
      // Use the same confirmation for an unknown email to avoid account disclosure.
      if (failure.code === 'auth/user-not-found') setSent(true);
      else setError(failure.code?.startsWith('auth/') ? 'Unable to send the reset email. Check the address or try again later.' : failure.message);
    } finally { setBusy(false); }
  }
  return <AuthLayout title="Reset your password." description="Enter your email and we’ll send a password reset link.">
    <form className="" onSubmit={submit} aria-busy={busy}>
      <AuthField id="email" label="Email Address" icon="bi-envelope" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} disabled={busy} />
      {error && <p className="my-4 text-sm leading-7 text-red-700" role="alert">{error}</p>}
      {sent && <p className="my-4 text-sm leading-7 text-emerald-700" role="status">If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.</p>}
      <button className="block w-full rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
      <Link className="my-4 block w-fit text-sm text-blue-600 hover:underline" to="/login">Back to log in</Link>
    </form>
  </AuthLayout>;
}
