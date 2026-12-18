import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { millis, requestNotifications, watchNotificationRead, watchRequests } from './contacts';
import MessageNotifications from './MessageNotifications';
import NotificationDismissals, { useNotificationDismissals } from './NotificationDismissals';

const empty = { user: null, requests: [], notifications: [], unread: 0, loading: false, error: '', readError: '', retry: () => {} };
const ContactsContext = createContext(empty);
export const useContacts = () => useContext(ContactsContext);
export default function ContactsProvider({ children }) {
  const { user } = useAuth();
  return <NotificationDismissals user={user}><ContactsState>{children}</ContactsState></NotificationDismissals>;
}
function ContactsState({ children }) {
  const { user } = useAuth();
  const { hidden } = useNotificationDismissals();
  const [state, setState] = useState({ owner: '', requests: [], loading: true, error: '' });
  const [read, setRead] = useState({ owner: '', time: null, error: '', ready: false });
  const [attempt, setAttempt] = useState(0);
  const uid = user?.deletionPending ? '' : user?.uid || '';
  const role = user?.role;
  useEffect(() => {
    if (!uid) return;
    setState({ owner: uid, requests: [], loading: true, error: '' });
    setRead({ owner: uid, time: null, error: '', ready: false });
    let alive = true;
    let stopRequests = () => {}; let stopRead = () => {};
    try {
      stopRequests = watchRequests({ uid, role }, requests => { if (alive) setState({ owner: uid, requests, loading: false, error: '' }); }, () => { if (alive) setState({ owner: uid, requests: [], loading: false, error: 'Unable to load contact requests. Please try again.' }); });
      stopRead = watchNotificationRead(uid, time => { if (alive) setRead({ owner: uid, time, error: '', ready: true }); }, () => { if (alive) setRead({ owner: uid, time: null, error: 'Unable to load notification read status.', ready: false }); });
    } catch { setState({ owner: uid, requests: [], loading: false, error: 'Unable to load contact requests. Please try again.' }); }
    return () => { alive = false; stopRequests(); stopRead(); };
  }, [uid, role, attempt]);
  const requests = state.owner === uid && uid ? state.requests : [];
  const notifications = useMemo(() => user ? requestNotifications(requests, user).filter(item => !hidden(item)) : [], [requests, user, hidden]);
  const lastRead = read.owner === uid ? millis(read.time) : 0;
  return <ContactsContext.Provider value={{
    user, requests, notifications: notifications.map(item => ({ ...item, unread: read.owner === uid && read.ready && millis(item.time) > lastRead })), unread: read.owner === uid && read.ready ? notifications.filter(item => millis(item.time) > lastRead).length : 0,
    loading: Boolean(uid) && (state.owner !== uid || state.loading), error: state.owner === uid ? state.error : '', readError: read.owner === uid ? read.error : '',
    retry: () => setAttempt(value => value + 1),
  }}><MessageNotifications user={user} requests={requests}>{children}</MessageNotifications></ContactsContext.Provider>;
}
