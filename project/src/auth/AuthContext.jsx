import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, reload, signOut } from 'firebase/auth';
import { getClientAuth } from './firebase';
import { loadProfile } from './profile';

const AuthContext = createContext(null);
export const dashboardPath = role => role === 'photographer' ? '/photographer-dashboard' : '/client-dashboard';
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ending, setEnding] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [error, setError] = useState('');
  const version = useRef(0);
  async function sync(account) {
    const current = ++version.current;
    try {
      const profile = account ? await loadProfile(account) : null;
      if (current === version.current) { setUser(profile); setError(''); if (profile) setSessionEnded(false); }
    } catch (failure) {
      if (current === version.current) { setUser(null); setError(failure.message); }
    } finally { if (current === version.current) setLoading(false); }
  }
  async function refresh() {
    try {
      const auth = getClientAuth();
      if (auth.currentUser) await reload(auth.currentUser);
      await sync(auth.currentUser);
    } catch { await logout(); }
  }
  useEffect(() => {
    let unsubscribe = () => {};
    try { unsubscribe = onAuthStateChanged(getClientAuth(), sync); }
    catch (failure) { setError(failure.message); setLoading(false); }
    return () => { version.current += 1; unsubscribe(); };
  }, []);
  async function endSession(action) {
    setEnding(true);
    try {
      if (action) await action();
      setSessionEnded(true);
      await signOut(getClientAuth());
      version.current += 1; setUser(null); setError(''); setLoading(false);
      navigate('/', { replace: true });
    } catch (failure) { setSessionEnded(false); throw failure; }
    finally { setEnding(false); }
  }
  const logout = () => endSession();
  return <AuthContext.Provider value={{ user, loading, ending, sessionEnded, error, refresh, logout, endSession }}>{children}</AuthContext.Provider>;
}
export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p role="status">Checking your session…</p>;
  if (user) return <Navigate to={user.deletionPending ? '/profile' : dashboardPath(user.role)} replace />;
  return children;
}
export function ProtectedRoute({ role, children }) {
  const { pathname } = useLocation();
  const { user, loading, ending, sessionEnded, error, refresh } = useAuth();
  if (loading || (ending && !user)) return <p role="status">{ending ? 'Signing out…' : 'Checking your session…'}</p>;
  if (error) return <div role="alert">{error} <button onClick={refresh}>Retry</button></div>;
  if (!user) return <Navigate to={sessionEnded ? '/' : '/login'} replace />;
  if (user.deletionPending && pathname !== '/profile') return <Navigate to="/profile" replace />;
  if (role && user.role !== role) return <Navigate to={dashboardPath(user.role)} replace />;
  return children;
}

