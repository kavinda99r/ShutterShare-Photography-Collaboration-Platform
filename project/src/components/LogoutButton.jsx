import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../auth/AuthContext';
import { toast } from './Toasts';

export default function LogoutButton({ variant = 'default', disabled = false }) {
  const { logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const cancel = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (confirming && !dialog.current.open) { dialog.current.showModal(); cancel.current?.focus(); }
    else if (!confirming && dialog.current.open) dialog.current.close();
  }, [confirming]);
  async function handleLogout() {
    if (busy) return;
    setBusy(true); setError('');
    try { await logout(); setConfirming(false); toast.success('You have been signed out of this browser.', 'Signed out'); }
    catch { setError('Unable to log out. Try again.'); }
    finally { setBusy(false); }
  }
  function dismiss() { if (!busy) { setConfirming(false); setError(''); } }
  return <>
    <button ref={trigger} type="button" className={variant === 'text' ? 'w-fit py-2 text-left text-sm font-medium text-slate-500 transition hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:opacity-50' : 'rounded-[4px] border border-slate-300 min-h-10 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50'} onClick={() => { setError(''); setConfirming(true); }} disabled={busy || disabled}>Log out</button>
    {createPortal(<dialog ref={dialog} aria-labelledby="logout-title" aria-describedby="logout-description" onCancel={event => { event.preventDefault(); dismiss(); }} onClose={() => { setConfirming(false); trigger.current?.focus(); }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-[4px] border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/40">
      <h2 id="logout-title" className="text-xl font-semibold">Log out?</h2>
      <p id="logout-description" className="mt-3 text-sm leading-7 text-slate-500">Are you sure you want to log out of your account in this browser?</p>
      {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button ref={cancel} type="button" disabled={busy} onClick={dismiss} className="rounded-[4px] border border-slate-300 min-h-10 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">Cancel</button>
        <button type="button" disabled={busy} onClick={handleLogout} className="rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy ? 'Logging out…' : 'Confirm logout'}</button>
      </div>
    </dialog>, document.body)}
  </>;
}
