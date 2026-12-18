import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMessageNotifications } from '../auth/MessageNotifications';
import { dismissMessageToasts, toast } from './Toasts';

export default function MessageToasts() {
  const { uid, deliveries } = useMessageNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const seen = useRef({ owner: '', contacts: new Map() });
  useEffect(() => {
    if (seen.current.owner !== uid) {
      seen.current = { owner: uid, contacts: new Map() };
      dismissMessageToasts();
    }
    if (!uid) return;
    const activeIds = new Set(deliveries.map(item => item.contactId));
    for (const id of seen.current.contacts.keys()) if (!activeIds.has(id)) dismissMessageToasts(id);
    const params = new URLSearchParams(location.search);
    for (const delivery of deliveries) {
      const { contactId, peerId, role, name, messages } = delivery;
      const path = role === 'client' ? '/client-dashboard' : '/photographer-dashboard';
      const field = role === 'client' ? 'photographer' : 'client';
      const viewing = location.pathname === path && params.get(field) === peerId && params.get('tab') === 'Messages' && document.visibilityState === 'visible' && document.hasFocus();
      if (viewing) dismissMessageToasts(contactId);
      const previous = seen.current.contacts.get(contactId);
      const ids = new Set(messages.map(item => item.id));
      // The first snapshot is existing history, not newly received messages.
      if (!previous) { seen.current.contacts.set(contactId, ids); continue; }
      const arrivals = messages.filter(item => !previous.has(item.id)).sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis());
      messages.forEach(item => previous.add(item.id));
      if (viewing || !arrivals.length) continue;
      const latest = arrivals[arrivals.length - 1];
      const url = `${path}?${field}=${encodeURIComponent(peerId)}&tab=Messages`;
      toast.message(latest.text.slice(0, 180), name, () => navigate(url), contactId);
    }
  }, [uid, deliveries, location.pathname, location.search, navigate]);
  useEffect(() => () => dismissMessageToasts(), []);
  return null;
}
