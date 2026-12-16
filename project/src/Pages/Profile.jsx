import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, dashboardPath } from '../auth/AuthContext';
import { changePassword, deleteAccount, accountError } from '../auth/account';
import AuthField from '../components/AuthField';
import WorkspaceHeader from '../components/WorkspaceHeader';
import LogoutButton from '../components/LogoutButton';
import Footer from '../components/Footer';
import PhotographerProfileEditor from '../components/PhotographerProfileEditor';

const primary = 'rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
export default function Profile() {
  const { user, endSession } = useAuth();
  const photographer = user.role === 'photographer' && !user.deletionPending;
  const [section, setSection] = useState(photographer ? 'photography' : 'account');
  const [busy, setBusy] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [confirming, setConfirming] = useState(user.deletionPending || false);
  async function submitPassword(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setPasswordError(''); setNotice('');
    if (data.get('new-password') !== data.get('confirm-new-password')) { setPasswordError('Passwords do not match.'); return; }
    setBusy('password');
    try { await changePassword(data.get('current-password'), data.get('new-password')); form.reset(); setNotice('Your password has been changed.'); }
    catch (failure) { setPasswordError(accountError(failure)); }
    finally { setBusy(''); }
  }
  async function submitDeletion(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    if (data.get('confirmation') !== 'DELETE') { setDeleteError('Type DELETE to confirm.'); return; }
    setBusy('delete'); setDeleteError('');
    try { await endSession(() => deleteAccount(data.get('delete-password'))); }
    catch (failure) { setDeleteError(accountError(failure)); }
    finally { setBusy(''); }
  }
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
    <WorkspaceHeader />
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-8">
      <Link className="text-sm font-medium text-blue-600 hover:underline" to={dashboardPath(user.role)}>← Back to dashboard</Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Your profile</h1>
      <p className="mt-1 text-sm leading-6 text-slate-500">Manage your account and security.</p>
      {photographer && <>
        <nav aria-label="Profile sections" className="mt-5 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {[['photography', 'Photography profile'], ['account', 'Account & security']].map(([value, label]) => <button key={value} type="button" aria-pressed={section === value} aria-controls={`${value}-panel`} onClick={() => setSection(value)} className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${section === value ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{label}</button>)}
        </nav>
        <div id="photography-panel" hidden={section !== 'photography'}><PhotographerProfileEditor /></div>
      </>}
      {user.deletionPending && <p role="status" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Your profile details were removed, but account deletion did not finish. Complete deletion below.</p>}
      <div id="account-panel" hidden={photographer && section !== 'account'}>
      <div className={`mt-6 grid items-start gap-5 md:grid-cols-2 ${user.deletionPending ? '' : 'xl:grid-cols-[.85fr_1.15fr_1fr]'}`}>
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="details-title">
        <h2 id="details-title" className="text-lg font-semibold">Account details</h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          {[['Name', user.displayName || 'Removed'], ['Email address', user.email], ['Account type', user.role === 'client' ? 'Client' : 'Photographer']].map(([label, value]) => <div key={label} className="grid gap-1 py-3"><dt className="text-xs text-slate-500">{label}</dt><dd className="break-words font-medium [overflow-wrap:anywhere]">{value}</dd></div>)}
        </dl>
      </section>
      {!user.deletionPending && <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 [&_fieldset>div]:mb-4 [&_input]:min-h-11" aria-labelledby="password-title">
        <h2 id="password-title" className="mb-5 text-lg font-semibold">Change password</h2>
        <form onSubmit={submitPassword} aria-busy={busy === 'password'}>
          <fieldset disabled={Boolean(busy)}>
            <AuthField id="current-password" label="Current password" icon="bi-lock" type="password" autoComplete="current-password" />
            <AuthField id="new-password" label="New password" icon="bi-lock" type="password" autoComplete="new-password" minLength={12} maxLength={128} aria-describedby="new-password-help" />
            <p id="new-password-help" className="-mt-1 mb-4 text-xs leading-5 text-slate-500">Use 12–128 characters with uppercase, lowercase, a number and a symbol.</p>
            <AuthField id="confirm-new-password" label="Confirm new password" icon="bi-lock" type="password" autoComplete="new-password" minLength={12} maxLength={128} />
            {passwordError && <p className="mb-4 text-sm text-red-700" role="alert">{passwordError}</p>}
            {notice && <p className="mb-4 text-sm text-emerald-700" role="status">{notice}</p>}
            <button className={primary} type="submit">{busy === 'password' ? 'Changing password…' : 'Change password'}</button>
          </fieldset>
        </form>
      </section>}
      <div className={`grid min-w-0 gap-5 ${user.deletionPending ? '' : 'md:col-span-2 md:grid-cols-2 xl:col-span-1 xl:grid-cols-1'}`}>
      <section className="rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="session-title">
        <h2 id="session-title" className="text-lg font-semibold">Your session</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-slate-500">Sign out of your account in this browser, including other open tabs.</p>
        <fieldset disabled={Boolean(busy)}><LogoutButton /></fieldset>
      </section>
      <section className="min-w-0 rounded-xl border border-red-200 bg-white p-5" aria-labelledby="delete-title">
        <h2 id="delete-title" className="text-lg font-semibold text-red-700">Delete account</h2>
        <p className="mt-2 mb-3 text-sm leading-6 text-slate-600">Permanently delete your sign-in account and remove your profile details. This cannot be undone.</p>
        <p className="mb-4 text-xs leading-5 text-slate-500">A minimal access-control record without your name or email is retained.</p>
        {!confirming ? <button className="rounded-lg border border-red-300 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50" disabled={Boolean(busy)} onClick={() => setConfirming(true)}>Delete account</button> :
          <form onSubmit={submitDeletion} aria-busy={busy === 'delete'}>
            <fieldset disabled={Boolean(busy)}>
              <AuthField id="delete-password" label="Password to delete account" icon="bi-lock" type="password" autoComplete="current-password" />
              <AuthField id="confirmation" label="Type DELETE to confirm" icon="bi-exclamation-triangle" autoComplete="off" pattern="DELETE" />
              {deleteError && <p role="alert" className="mb-4 text-sm text-red-700">{deleteError}</p>}
              <div className="flex flex-wrap gap-3"><button className="rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800" type="submit">{busy === 'delete' ? 'Deleting account…' : 'Permanently delete account'}</button><button className="rounded-lg border border-slate-300 px-5 py-3 text-sm" type="button" onClick={() => { setConfirming(false); setDeleteError(''); }}>Cancel</button></div>
            </fieldset>
          </form>}
      </section>
      </div>
      </div>
      </div>
    </main><Footer />
  </div>;
}
