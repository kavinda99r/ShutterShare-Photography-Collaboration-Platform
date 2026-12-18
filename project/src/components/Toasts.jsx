import Icon from './Icon';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

let notifications = [];
let sequence = 0;
const listeners = new Set();
const publish = () => listeners.forEach(listener => listener());
export function dismissToast(id) { notifications = notifications.filter(item => item.id !== id); publish(); }
export function clearToasts() { notifications = []; publish(); }
export function dismissMessageToasts(contactId) { notifications = notifications.filter(item => !item.messageToast || (contactId && item.contactId !== contactId)); publish(); }
function notify(type, message, title, options = {}) {
  if (!message) return;
  const id = ++sequence;
  notifications = [...notifications.filter(item => options.messageToast ? !(item.messageToast && item.contactId === options.contactId) : item.message !== message), { id, type, message, title, ...options }].slice(-3);
  publish();
  return id;
}
export const toast = {
  success: (message, title = 'Success') => notify('success', message, title),
  error: (message, title = 'Unable to complete action') => notify('error', message, title),
  info: (message, title = 'Update') => notify('info', message, title),
  message: (message, title, onClick, contactId) => notify('info', message, title, { onClick, contactId, messageToast: true }),
};
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => notifications;
function Toast({ item }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismissToast(item.id), item.type === 'error' ? 9000 : 5000);
    return () => clearTimeout(timer);
  }, [item.id, item.type, paused]);
  const style = item.type === 'success' ? 'border-l-emerald-500' : item.type === 'error' ? 'border-l-red-500' : 'border-l-blue-500';
  const iconColor = item.type === 'success' ? 'text-emerald-600' : item.type === 'error' ? 'text-red-600' : 'text-blue-600';
  return <div role={item.type === 'error' ? 'alert' : 'status'} aria-atomic="true" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }} className={`pointer-events-auto flex items-start gap-3 rounded-[4px] border border-l-[3px] border-slate-200 ${style} bg-white p-4 text-slate-900 shadow-lg shadow-slate-900/10`}>
    <Icon name={item.type} className={`mt-0.5 ${iconColor}`} />
    {item.onClick ? <button type="button" aria-label={`Open messages from ${item.title}`} onClick={() => { dismissToast(item.id); item.onClick(); }} className="min-w-0 flex-1 text-left text-sm leading-6 outline-none [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:ring-blue-600"><span className="font-semibold">{item.title}</span>: <span>{item.message}</span></button> : <p className="min-w-0 flex-1 text-sm font-medium leading-6 [overflow-wrap:anywhere]">{item.message}</p>}
    <button type="button" aria-label="Dismiss notification" onClick={() => dismissToast(item.id)} className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-[4px] text-slate-400 hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"><Icon name="close" size={14} /></button>
  </div>;
}
export default function Toasts() {
  const items = useSyncExternalStore(subscribe, snapshot, snapshot);
  return createPortal(<div className="pointer-events-none fixed bottom-5 right-4 z-[100] grid w-[calc(100%-2rem)] max-w-sm gap-3 sm:right-6" aria-label="Notifications">{items.map(item => <Toast key={item.id} item={item} />)}</div>, document.body);
}
