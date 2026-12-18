import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, dashboardPath } from '../auth/AuthContext';
import { changePassword, deleteAccount, accountError } from '../auth/account';
import AuthField from '../components/AuthField';
import WorkspaceHeader from '../components/WorkspaceHeader';
import LogoutButton from '../components/LogoutButton';
import Footer from '../components/Footer';
import PhotographerProfileEditor from '../components/PhotographerProfileEditor';
import AccountDetailsEditor from '../components/AccountDetailsEditor';
import { toast } from '../components/Toasts';

const primary = 'rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
export default function Profile() {
  const { user, endSession } = useAuth();
  const photographer = user.role === 'photographer' && !user.deletionPending;
  const [section, setSection] = useState(user.deletionPending ? 'security' : 'account');
  const [busy, setBusy] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [confirming, setConfirming] = useState(user.deletionPending || false);
  async function submitPassword(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setPasswordError('');
    if (data.get('new-password') !== data.get('confirm-new-password')) { setPasswordError('Passwords do not match.'); return; }
    setBusy('password');
    try { await changePassword(data.get('current-password'), data.get('new-password')); form.reset(); toast.success('Your password has been changed.', 'Password updated'); }
    catch (failure) { toast.error(accountError(failure), 'Password not changed'); }
    finally { setBusy(''); }
  }
  async function submitDeletion(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    if (data.get('confirmation') !== 'DELETE') { setDeleteError('Type DELETE to confirm.'); return; }
    setBusy('delete'); setDeleteError('');
    try { await endSession(() => deleteAccount(data.get('delete-password'))); toast.success('Your account has been deleted.', 'Account deleted'); }
    catch (failure) { toast.error(accountError(failure), 'Account not deleted'); }
    finally { setBusy(''); }
  }
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
    <WorkspaceHeader />
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-8">
      <div className="flex justify-end"><Link className="text-sm font-medium text-blue-600 hover:underline" to={dashboardPath(user.role)}>Back to dashboard</Link></div>
      <h1 className="sr-only">Your profile</h1>
      {user.deletionPending && <p role="status" className="mt-5 rounded-[4px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Your profile details were removed, but account deletion did not finish. Complete deletion below.</p>}
      <div className="mt-5 grid items-start gap-5 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="md:sticky md:top-6">
          <nav aria-label="Profile sections" className="flex flex-col items-start gap-1">
            {[
              ['account', 'Account details'],
              ...(photographer ? [['photography', 'Photography profile']] : []),
              ['security', 'Password & security'],
            ].map(([value, label]) => <button key={value} id={`${value}-menu`} type="button" aria-pressed={section === value} aria-controls={`${value}-panel`} disabled={Boolean(busy)} onClick={() => setSection(value)} className={`py-2 text-left text-sm transition hover:text-blue-600 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${section === value ? 'font-semibold text-blue-600' : 'font-medium text-slate-500'}`}>{label}</button>)}
            <LogoutButton variant="text" disabled={Boolean(busy)} />
          </nav>
        </aside>
        <div className="min-w-0">
          <div id="account-panel" role="region" aria-labelledby="account-menu" hidden={section !== 'account'}>
            <AccountDetailsEditor disabled={Boolean(busy)} />
          </div>
          {photographer && <div id="photography-panel" role="region" aria-labelledby="photography-menu" hidden={section !== 'photography'} className="[&>section]:mt-0"><PhotographerProfileEditor /></div>}
          <div id="security-panel" role="region" aria-label="Password and security" hidden={section !== 'security'}>
            <h2 className="mb-4 text-xl font-semibold">Password & security</h2>
            <div className="grid items-start gap-4 xl:grid-cols-2">
              {!user.deletionPending && (
<section className="min-w-0 rounded-[4px] border border-slate-200 bg-white p-5 [&_fieldset>div]:mb-4 [&_input]:min-h-10" aria-labelledby="password-title">
        <h2 id="password-title" className="mb-5 text-lg font-semibold">Change password</h2>
        <form onSubmit={submitPassword} aria-busy={busy === 'password'}>
          <fieldset disabled={Boolean(busy)}>
            <AuthField id="current-password" label="Current password" icon="bi-lock" type="password" autoComplete="current-password" />
            <AuthField id="new-password" label="New password" icon="bi-lock" type="password" autoComplete="new-password" minLength={12} maxLength={128} aria-describedby="new-password-help" />
            <p id="new-password-help" className="-mt-1 mb-4 text-xs leading-5 text-slate-500">Use 12–128 characters with uppercase, lowercase, a number and a symbol.</p>
            <AuthField id="confirm-new-password" label="Confirm new password" icon="bi-lock" type="password" autoComplete="new-password" minLength={12} maxLength={128} />
            {passwordError && <p className="mb-4 text-sm text-red-700" role="alert">{passwordError}</p>}
            <button className={primary} type="submit">{busy === 'password' ? 'Changing password…' : 'Change password'}</button>
          </fieldset>
        </form>
      </section>
              )}
<section className="min-w-0 rounded-[4px] border border-red-200 bg-white p-5" aria-labelledby="delete-title">
        <h2 id="delete-title" className="text-lg font-semibold text-red-700">Delete account</h2>
        <p className="mt-2 mb-3 text-sm leading-6 text-slate-600">Permanently delete your sign-in account and remove your profile details. This cannot be undone.</p>
        <p className="mb-4 text-xs leading-5 text-slate-500">A minimal access-control record without your name or email is retained.</p>
        {!confirming ? <button className="rounded-[4px] border border-red-300 min-h-10 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50" disabled={Boolean(busy)} onClick={() => setConfirming(true)}>Delete account</button> :
          <form onSubmit={submitDeletion} aria-busy={busy === 'delete'}>
            <fieldset disabled={Boolean(busy)}>
              <AuthField id="delete-password" label="Password to delete account" icon="bi-lock" type="password" autoComplete="current-password" />
              <AuthField id="confirmation" label="Type DELETE to confirm" icon="bi-exclamation-triangle" autoComplete="off" pattern="DELETE" />
              {deleteError && <p role="alert" className="mb-4 text-sm text-red-700">{deleteError}</p>}
              <div className="flex flex-wrap gap-3"><button className="rounded-[4px] bg-red-700 min-h-10 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800" type="submit">{busy === 'delete' ? 'Deleting account…' : 'Permanently delete account'}</button><button className="rounded-[4px] border border-slate-300 min-h-10 px-3 py-2 text-sm" type="button" onClick={() => { setConfirming(false); setDeleteError(''); }}>Cancel</button></div>
            </fieldset>
          </form>}
      </section>
            </div>
          </div>
        </div>
      </div>
    </main><Footer />
  </div>;
}
