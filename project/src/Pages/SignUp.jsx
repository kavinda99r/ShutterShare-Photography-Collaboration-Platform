import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth';
import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/AuthField';
import { getClientAuth } from '../auth/firebase';
import { createProfile } from '../auth/profile';
import { dashboardPath, useAuth } from '../auth/AuthContext';

export default function Signup() {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = data.get('password');
    if (password !== data.get('confirm-password')) { setError('Passwords do not match.'); return; }
    setBusy(true); setError('');
    let auth;
    let accountCreated = false;
    let newAccount;
    try {
      auth = getClientAuth();
      const email = data.get('email').trim();
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      newAccount = credential.user;
      await createProfile(newAccount, data.get('username').trim(), data.get('role'));
      accountCreated = true;
      await refresh();
    } catch (failure) {
      if (newAccount && !accountCreated) await deleteUser(newAccount).catch(() => {});
      setError(failure.code?.startsWith('auth/') ? 'Unable to create account. Please try again later.' : failure.message);
    } finally {
      setBusy(false);
    }
  }
  if (user) return <Navigate to={dashboardPath(user.role)} replace />;
  return <AuthLayout signup title="Create your account." description="Find your place in the creative process.">
    <form className="" onSubmit={submit} aria-busy={busy}>
        <fieldset className="mb-5 [&_legend]:mb-2 [&_legend]:text-sm [&_legend]:font-medium [&_legend]:text-slate-700" disabled={busy}><legend>I’m joining as</legend><div className="grid grid-cols-2 gap-3"><label className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-slate-300 p-3 text-sm text-slate-600 has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:text-blue-700"><input type="radio" name="role" value="client" defaultChecked required /><i className="bi bi-person" aria-hidden="true" /><span>Client</span></label><label className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-slate-300 p-3 text-sm text-slate-600 has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:text-blue-700"><input type="radio" name="role" value="photographer" required /><i className="bi bi-camera" aria-hidden="true" /><span>Photographer</span></label></div></fieldset>
        <AuthField id="username" label="Username" icon="bi-person" placeholder="Your name" autoComplete="nickname" minLength={2} maxLength={80} disabled={busy} />
        <AuthField id="email" label="Email Address" icon="bi-envelope" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} disabled={busy} />
        <AuthField id="password" label="Password" icon="bi-lock" type="password" placeholder="Create a password" autoComplete="new-password" minLength={12} maxLength={128} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{12,128}" aria-describedby="password-help" disabled={busy} />
        <p id="password-help" className="-mt-2 mb-5 text-xs leading-6 text-slate-500">Use 12–128 characters with uppercase, lowercase, a number and a symbol.</p>
        <AuthField id="confirm-password" label="Confirm password" icon="bi-lock" type="password" placeholder="Repeat your password" autoComplete="new-password" minLength={12} maxLength={128} disabled={busy} />
        <button className="block w-full rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    {error && <p className="my-4 text-sm leading-7 text-red-700" role="alert">{error}</p>}
  </AuthLayout>;
}
