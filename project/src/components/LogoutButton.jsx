import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export default function LogoutButton() {
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function handleLogout() {
    setBusy(true); setError('');
    try { await logout(); }
    catch { setError('Unable to log out. Try again.'); }
    finally { setBusy(false); }
  }
  return <><button type="button" className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50" onClick={handleLogout} disabled={busy}>{busy ? 'Logging out…' : 'Log out'}</button>{error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}</>;
}
