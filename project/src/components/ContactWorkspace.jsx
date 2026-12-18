import { useEffect, useId, useRef, useState } from 'react';
import { useContacts } from '../auth/ContactsContext';
import { sendMessage, watchMessages } from '../auth/messages';
import { useSearchParams } from 'react-router-dom';
import { useMessageNotifications } from '../auth/MessageNotifications';
import Icon from './Icon';
import { visibleContact } from '../auth/contacts';

function Messages({ contact, user }) {
  const { markRead } = useMessageNotifications();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const bottom = useRef(null);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    let unsubscribe;
    const fail = () => { if (active) { setMessages([]); setLoading(false); setError('Unable to load messages. Please try again.'); } };
    try { unsubscribe = watchMessages(contact.id, items => { if (active) { setMessages(items); setLoading(false); setError(''); } }, fail); }
    catch { fail(); }
    return () => { active = false; unsubscribe?.(); };
  }, [contact.id, attempt]);
  useEffect(() => { bottom.current?.scrollIntoView?.({ block: 'nearest' }); }, [messages]);
  useEffect(() => {
    const read = () => { if (document.visibilityState === 'visible' && document.hasFocus()) markRead(contact.id).catch(() => setError('Unable to mark messages as read. Please try again.')); };
    if (!loading) read();
    document.addEventListener('visibilitychange', read); window.addEventListener('focus', read);
    return () => { document.removeEventListener('visibilitychange', read); window.removeEventListener('focus', read); };
  }, [contact.id, markRead, loading]);
  async function submit(event) {
    event.preventDefault();
    if (sending || !draft.trim()) return;
    setSending(true); setError('');
    try { await sendMessage(contact.id, draft); setDraft(''); }
    catch (failure) { setError(failure.code === 'permission-denied' ? 'Messaging is unavailable for this contact. Check your connection and contact access.' : failure.message || 'Unable to send. Please try again.'); }
    finally { setSending(false); }
  }
  return <section aria-label="Messages" className="rounded-[4px] border border-slate-200 bg-white">
    <h2 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">{user.uid === contact.clientId ? contact.photographerName || 'Photographer' : contact.clientName || 'Client'}</h2>
    <div role="log" aria-label="Conversation" aria-live="polite" className="flex h-[min(50dvh,480px)] min-h-48 flex-col gap-3 overflow-y-auto p-4 sm:p-6">
      {loading ? <p role="status" className="text-sm text-slate-500">Loading messages…</p> : !messages.length && <p className="m-auto text-sm text-slate-500">No messages yet. Start the conversation.</p>}
      {messages.map(message => <div key={message.id} className={`max-w-[85%] rounded-[4px] px-3 py-2 ${message.senderId === user.uid ? 'self-end bg-blue-600 text-white' : 'self-start bg-slate-100 text-slate-900'}`}>
        <p className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">{message.text}</p>
        <p className="mt-1 text-[11px] opacity-70">{message.pending ? 'Sending…' : message.createdAt?.toDate ? message.createdAt.toDate().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Syncing…'}</p>
      </div>)}<div ref={bottom} />
    </div>
    {error && <p role="alert" className="px-4 pb-3 text-sm text-red-700">{error} <button onClick={() => setAttempt(value => value + 1)} className="underline">Retry</button></p>}
    <form onSubmit={submit} className="flex items-end gap-3 border-t border-slate-200 p-4">
      <label className="sr-only" htmlFor="message-input">Message</label>
      <textarea id="message-input" rows={1} maxLength={4000} value={draft} disabled={sending} onChange={event => setDraft(event.target.value)} placeholder="Write a message…" className="h-10 min-h-10 min-w-0 flex-1 resize-none rounded-[4px] border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
      <button aria-label={sending ? 'Sending message' : 'Send'} title="Send message" disabled={sending || loading || !draft.trim()} className="grid h-10 min-h-10 place-items-center rounded-[4px] bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Icon name="send" size={20} /></button>
    </form>
  </section>;
}

export default function ContactWorkspace({ peerId, role, children }) {
  const { requests, user } = useContacts();
  const contact = requests.find(item => item[role === 'client' ? 'photographerId' : 'clientId'] === peerId && item.status === 'accepted' && visibleContact(item, role));
  const [params, setParams] = useSearchParams();
  const { unreadByContact } = useMessageNotifications();
  const tab = ['Photos', 'Messages', 'Profile'].includes(params.get('tab')) ? params.get('tab') : contact || role === 'photographer' ? 'Photos' : 'Profile';
  const setTab = name => setParams(previous => { const next = new URLSearchParams(previous); next.set('tab', name); return next; }, { replace: true });
  const id = useId();
  const tabs = ['Photos', 'Messages', 'Profile'];
  return <div className="relative min-w-0 rounded-[4px] border border-slate-200 bg-white p-6 pt-4 sm:p-8 sm:pt-4">
    <button type="button" aria-label="Close contact" title="Close" onClick={() => setParams({}, { replace: true })} className="absolute right-2 top-2 grid size-10 place-items-center rounded-[4px] text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"><Icon name="close" /></button>
    <div role="tablist" aria-label="Contact workspace" className="mb-6 flex pr-10">
      {tabs.map((name, index) => <button key={name} id={`${id}-${name}`} role="tab" type="button" aria-selected={tab === name} aria-controls={`${id}-panel`} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)} onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (index + 1) % 3 : event.key === 'ArrowLeft' ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
        if (next !== null) { event.preventDefault(); setTab(tabs[next]); event.currentTarget.parentElement.children[next].focus(); }
      }} className={`border-b-2 px-3 py-2 text-sm font-medium ${tab === name ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>{name}{name === 'Messages' && unreadByContact[contact?.id] > 0 && <span className="ml-2 rounded-[4px] bg-blue-600 px-1.5 py-0.5 text-xs text-white">{unreadByContact[contact.id]}</span>}</button>)}
    </div>
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`}>
      {tab === 'Profile' ? children : tab === 'Photos' ? <section className="rounded-[4px] border border-slate-200 bg-white px-6 py-16 text-center"><h2 className="text-xl font-semibold">Photos</h2><p className="mt-3 text-sm text-slate-500">Coming soon</p></section> : contact && user ? <Messages key={contact.id} contact={contact} user={user} /> : <p className="rounded-[4px] border border-slate-200 bg-white p-6 text-sm text-slate-500">Messaging becomes available after the contact request is accepted.</p>}
    </div>
  </div>;
}
