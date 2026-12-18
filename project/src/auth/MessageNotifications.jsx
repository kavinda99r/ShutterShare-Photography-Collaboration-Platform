import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { markMessagesRead, watchIncomingMessages, watchMessageRead } from './messages';
import { visibleContact } from './contacts';
import { useNotificationDismissals } from './NotificationDismissals';

const MessageContext = createContext({ uid: '', deliveries: [], notifications: [], unread: 0, unreadByContact: {}, markRead: async () => {}, markAllRead: async () => {}, error: '', retry: () => {} });
export const useMessageNotifications = () => useContext(MessageContext);
export default function MessageNotifications({ user, requests, children }) {
  const { hidden } = useNotificationDismissals();
  const uid = user?.deletionPending ? '' : user?.uid || '';
  const contacts = requests.filter(item => item.status === 'accepted' && visibleContact(item, user?.role));
  const signature = JSON.stringify(contacts.map(item => [item.id, item.clientId, item.photographerId]).sort());
  const [state, setState] = useState({ owner: '', entries: {} });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    const stops = [];
    setState({ owner: uid, entries: {} });
    const update = (id, patch) => { if (alive) setState(previous => ({ owner: uid, entries: { ...previous.entries, [id]: { ...previous.entries[id], ...patch } } })); };
    for (const [id, clientId, photographerId] of JSON.parse(signature)) {
      const fail = () => update(id, { error: true, messages: [], ready: false });
      try {
        stops.push(watchIncomingMessages(id, uid === clientId ? photographerId : clientId, messages => update(id, { messages, error: false }), fail));
        stops.push(watchMessageRead(id, uid, time => update(id, { time, ready: true }), fail));
      } catch { fail(); }
    }
    return () => { alive = false; stops.forEach(stop => stop()); };
  }, [uid, signature, attempt]);
  const entries = state.owner === uid && uid ? state.entries : {};
  const notifications = useMemo(() => contacts.flatMap(contact => {
    const entry = entries[contact.id];
    if (!entry?.ready || entry.error) return [];
    const unread = (entry.messages || []).filter(message => message.createdAt.toMillis() > (entry.time?.toMillis?.() || 0));
    if (!unread.length) return [];
    const latest = unread.reduce((a, b) => a.createdAt.toMillis() > b.createdAt.toMillis() ? a : b);
    const name = uid === contact.clientId ? contact.photographerName : contact.clientName;
    return [{ id: `message:${contact.id}`, contactId: contact.id, count: unread.length, title: name, message: latest.text, time: latest.createdAt, url: uid === contact.clientId ? `/client-dashboard?photographer=${encodeURIComponent(contact.photographerId)}&tab=Messages` : `/photographer-dashboard?client=${encodeURIComponent(contact.clientId)}&tab=Messages` }];
  }).sort((a, b) => b.time.toMillis() - a.time.toMillis()), [entries, contacts, uid]);
  const markRead = useCallback(async id => {
    const entry = entries[id];
    if (!entry?.ready || entry.error) return;
    const latest = (entry.messages || []).reduce((last, item) => !last || item.createdAt.toMillis() > last.toMillis() ? item.createdAt : last, null);
    if (latest && latest.toMillis() > (entry.time?.toMillis?.() || 0)) await markMessagesRead(id, latest);
  }, [entries]);
  const unreadByContact = Object.fromEntries(notifications.map(item => [item.contactId, item.count]));
  const visible = notifications.filter(item => !hidden(item));
  const deliveries = contacts.filter(item => entries[item.id]?.messages && !entries[item.id].error).map(item => ({ contactId: item.id, peerId: uid === item.clientId ? item.photographerId : item.clientId, role: user.role, name: uid === item.clientId ? item.photographerName : item.clientName, messages: entries[item.id].messages }));
  return <MessageContext.Provider value={{ uid, deliveries, notifications: visible, unread: visible.reduce((sum, item) => sum + item.count, 0), unreadByContact, markRead, markAllRead: () => Promise.all(notifications.map(item => markRead(item.contactId))), error: Object.values(entries).some(item => item.error) ? 'Unable to sync message notifications.' : '', retry: () => setAttempt(value => value + 1) }}>{children}</MessageContext.Provider>;
}
