import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContacts } from '../auth/ContactsContext';
import { markNotificationsRead, millis, respondToRequest } from '../auth/contacts';
import ConfirmDialog from './ConfirmDialog';
import { toast } from './Toasts';
import { useMessageNotifications } from '../auth/MessageNotifications';
import { useNotificationDismissals } from '../auth/NotificationDismissals';
import Icon from './Icon';

export default function NotificationPanel({ onNavigate }) {
  const { user, notifications, loading, error, readError, unread, retry } = useContacts();
  const messages = useMessageNotifications();
  const dismissals = useNotificationDismissals();
  const [deleting, setDeleting] = useState(false);
  async function remove(items) {
    if (deleting) return;
    setDeleting(true);
    try { await dismissals.dismiss(items); toast.success(items.length === 1 ? 'Notification deleted.' : 'Notifications cleared.'); }
    catch { toast.error('Unable to delete notifications. Please try again.'); }
    finally { setDeleting(false); }
  }
  const deleteButton = item => <button type="button" aria-label={`Delete notification: ${item.title}`} title="Delete notification" disabled={deleting} onClick={() => remove([item])} className="absolute right-2 top-2 grid size-8 place-items-center rounded-[4px] text-slate-400 hover:text-red-600 disabled:opacity-50"><Icon name="trash" size={16} /></button>;
  const [confirmation, setConfirmation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [decisionError, setDecisionError] = useState('');
  const [marking, setMarking] = useState(false);
  async function respond() {
    if (busy) return;
    setBusy(true); setDecisionError('');
    try { await respondToRequest(confirmation.request.id, confirmation?.decision); toast.success(`You ${confirmation?.decision} ${confirmation?.request.clientName}’s contact request.`, 'Request updated'); setConfirmation(null); }
    catch (failure) { setDecisionError(failure.code === 'permission-denied' ? 'This request is no longer available or your account cannot respond.' : failure.message || 'Unable to respond. Please try again.'); }
    finally { setBusy(false); }
  }
  async function markRead() {
    setMarking(true);
    const latest = notifications.reduce((last, item) => millis(item.time) > millis(last) ? item.time : last, null);
    try { await Promise.all([latest ? markNotificationsRead(user.uid, latest) : Promise.resolve(), messages.markAllRead()]); }
    catch { toast.error('Unable to mark notifications as read. Please try again.'); }
    finally { setMarking(false); }
  }
  return <>
    <div className="flex justify-end border-b border-slate-100 px-4 py-2"><button type="button" disabled={deleting || !user || !(notifications.length + messages.notifications.length)} onClick={() => remove([...notifications, ...messages.notifications])} className="text-xs font-medium text-slate-600 hover:underline disabled:text-slate-400">{deleting ? 'Deleting…' : 'Clear all'}</button></div>
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4"><h2 className="text-sm font-semibold">Notifications</h2><button type="button" disabled={!(unread + messages.unread) || marking || !user} onClick={markRead} className="text-xs font-medium text-blue-600 hover:underline disabled:text-slate-400 disabled:no-underline">{marking ? 'Updating…' : 'Mark all read'}</button></div>
    <div className="max-h-[min(65vh,480px)] overflow-y-auto overscroll-contain">
      {messages.notifications.length > 0 && <section aria-label="Unread messages" className="border-b border-slate-100"><h3 className="px-4 pt-4 text-xs font-semibold text-slate-500">Messages · {messages.unread} unread</h3><ul className="divide-y divide-slate-100">{messages.notifications.map(item => <li key={item.id} className="relative">{deleteButton(item)}<Link to={item.url} onClick={onNavigate} className="block bg-blue-50/50 p-4 pr-12 hover:bg-blue-50"><p className="flex items-center justify-between gap-3 text-sm font-semibold"><span>{item.title}</span><span className="rounded-[4px] bg-blue-600 px-2 py-0.5 text-xs text-white">{item.count} unread</span></p><p className="mt-1 line-clamp-2 text-sm text-slate-600 [overflow-wrap:anywhere]">{item.message}</p><time className="mt-2 block text-xs text-slate-400" dateTime={item.time.toDate().toISOString()}>{item.time.toDate().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time></Link></li>)}</ul></section>}
      {messages.error && <p role="alert" className="p-4 text-xs text-amber-700">{messages.error} <button onClick={messages.retry} className="underline">Retry</button></p>}
      {dismissals.error && <p role="alert" className="p-4 text-xs text-amber-700">{dismissals.error}</p>}
      {loading ? <p className="p-5 text-sm text-slate-500">Loading notifications…</p> : error ? <div role="alert" className="p-5 text-sm text-red-700">{error}<button type="button" className="ml-2 underline" onClick={retry}>Retry</button></div> : !notifications.length ? <p className="p-5 text-sm text-slate-500">No contact notifications yet.</p> : <ul className="divide-y divide-slate-100">{notifications.map(item => <li key={item.id} className={`relative p-4 pr-12 ${item.unread ? 'bg-blue-50/50' : ''}`}>
        {deleteButton(item)}<p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-sm leading-6 text-slate-600">{item.message}</p>
        <time dateTime={new Date(millis(item.time)).toISOString()} className="mt-2 block text-xs text-slate-400">{new Date(millis(item.time)).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
        {user?.role === 'client' && <Link onClick={onNavigate} to={`/client-dashboard?photographer=${encodeURIComponent(item.request.photographerId)}`} className="mt-2 inline-block text-xs font-medium text-blue-600 hover:underline">View photographer</Link>}
        {user?.role === 'photographer' && item.request.status === 'accepted' && <Link onClick={onNavigate} to={`/photographer-dashboard?client=${encodeURIComponent(item.request.clientId)}`} className="mt-2 inline-block text-xs font-medium text-blue-600 hover:underline">View client</Link>}
        {item.actionable && <div className="mt-3 flex gap-2"><button type="button" onClick={() => { setDecisionError(''); setConfirmation({ request: item.request, decision: 'accepted' }); }} className="min-h-10 rounded-[4px] bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">Accept</button><button type="button" onClick={() => { setDecisionError(''); setConfirmation({ request: item.request, decision: 'declined' }); }} className="min-h-10 rounded-[4px] border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50">Decline</button></div>}
      </li>)}</ul>}
      {readError && <p className="border-t border-slate-100 p-4 text-xs text-amber-700">{readError}</p>}
    </div>
    <ConfirmDialog open={Boolean(confirmation)} title={confirmation?.decision === 'accepted' ? 'Accept contact request?' : 'Decline contact request?'} confirmLabel={confirmation?.decision === 'accepted' ? 'Confirm accept' : 'Confirm decline'} busy={busy} error={decisionError} onConfirm={respond} onCancel={() => { if (!busy) setConfirmation(null); }}>{confirmation?.decision === 'accepted' ? `Accept ${confirmation?.request.clientName}’s request? They will be notified and added to your contacted clients.` : `Decline ${confirmation?.request.clientName}’s request? They will be notified of your decision.`}</ConfirmDialog>
  </>;
}


