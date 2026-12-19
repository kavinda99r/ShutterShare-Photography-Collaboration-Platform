import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { toast } from './Toasts';
import ConfirmDialog from './ConfirmDialog';

export default function LogoutButton({ variant = 'default', disabled = false }) {
  const { logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function handleLogout() {
    if (busy) return;
    setBusy(true); setError('');
    setConfirming(false);
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) await new Promise(resolve => setTimeout(resolve, 280));
    try { await logout(); setConfirming(false); toast.success('You have been signed out of this browser.', 'Signed out'); }
    catch { setError('Unable to log out. Try again.'); setConfirming(true); }
    finally { setBusy(false); }
  }
  function dismiss() { if (!busy) { setConfirming(false); setError(''); } }
  return <>
    <button type="button" className={variant === 'text' ? 'w-fit py-2 text-left text-sm font-medium text-slate-500 transition hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:opacity-50' : 'rounded-[4px] border border-slate-300 min-h-10 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50'} onClick={() => { setError(''); setConfirming(true); }} disabled={busy || disabled}>Log out</button>
    <ConfirmDialog open={confirming} title="Log out?" confirmLabel={busy ? 'Logging out…' : 'Confirm logout'} busy={busy} error={error} onConfirm={handleLogout} onCancel={dismiss}>Are you sure you want to log out of your account in this browser?</ConfirmDialog>
  </>;
}
