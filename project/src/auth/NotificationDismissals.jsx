import { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { getClientAuth, getDatabase } from './firebase';
const Context = createContext({ hidden: () => false, dismiss: async () => {}, error: '' });
export const useNotificationDismissals = () => useContext(Context);
export async function dismissNotification(id, through) {
  const uid = getClientAuth().currentUser?.uid;
  if (!uid || !through?.toMillis) throw new Error('Wait for notifications to finish loading.');
  const db = getDatabase();
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'users', uid, 'notificationDismissals', encodeURIComponent(id));
    const previous = await transaction.get(ref);
    if (previous.exists() && previous.data().through.toMillis() >= through.toMillis()) return;
    transaction.set(ref, { through });
  });
}
export default function NotificationDismissals({ user, children }) {
  const uid = user?.deletionPending ? '' : user?.uid || '';
  const [state, setState] = useState({ owner: '', values: {}, error: '' });
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    const fail = () => { if (alive) setState({ owner: uid, values: {}, error: 'Unable to sync deleted notifications.' }); };
    let stop;
    try { stop = onSnapshot(collection(getDatabase(), 'users', uid, 'notificationDismissals'), snapshot => { if (alive) setState({ owner: uid, values: Object.fromEntries(snapshot.docs.map(item => [item.id, item.data().through.toMillis()])), error: '' }); }, fail); }
    catch { fail(); }
    return () => { alive = false; stop?.(); };
  }, [uid]);
  return <Context.Provider value={{ hidden: item => state.owner === uid && (state.values[encodeURIComponent(item.id)] ?? -1) >= (item.time?.toMillis?.() ?? (typeof item.time === 'number' ? item.time : 0)), dismiss: items => Promise.all(items.map(item => dismissNotification(item.id, item.time))), error: state.owner === uid ? state.error : '' }}>{children}</Context.Provider>;
}
