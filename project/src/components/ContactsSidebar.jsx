import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useContacts } from '../auth/ContactsContext';
import { useMessageNotifications } from '../auth/MessageNotifications';
import { removeContact, visibleContact } from '../auth/contacts';
import ConfirmDialog from './ConfirmDialog';
import Icon from './Icon';
import { toast } from './Toasts';

export default function ContactsSidebar({ role, selectedId }) {
  const { requests, loading, error, retry } = useContacts();
  const { unreadByContact } = useMessageNotifications();
  const [, setParams] = useSearchParams();
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const client = role === 'client';
  const name = item => client ? item?.photographerName : item?.clientName;
  const contacts = requests.filter(item => visibleContact(item, role)).sort((a, b) => name(a).localeCompare(name(b)));
  async function confirmRemove() {
    if (busy) return;
    setBusy(true); setFailure('');
    try {
      await removeContact(removing.id);
      if (selectedId === (client ? removing.photographerId : removing.clientId)) setParams({}, { replace: true });
      toast.success(`Your connection with ${name(removing)} and shared messages were permanently deleted.`, 'Connection deleted');
      setRemoving(null);
    } catch (error) { setFailure(error.code === 'permission-denied' ? 'Unable to finish deleting this connection. Please check contact access and try again.' : 'Unable to finish deleting this connection. Messaging may already be disabled. Please retry to complete permanent deletion.'); }
    finally { setBusy(false); }
  }
  return <>
    <aside className="min-w-0 rounded-[4px] border border-slate-200 bg-white lg:sticky lg:top-6" aria-label={client ? 'Contacted photographers' : 'Contacted clients'}>
      <h2 className="border-b border-slate-100 px-4 py-4 text-sm font-semibold">{client ? 'Contacted photographers' : 'Contacted clients'}</h2>
      {loading ? <p className="p-4 text-xs leading-6 text-slate-500">Loading contacts…</p> : error ? <div role="alert" className="p-4 text-xs leading-6 text-red-700">{error}<button type="button" onClick={retry} className="ml-2 underline">Retry</button></div> : contacts.length ? <ul className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto">{contacts.map(item => {
        const id = client ? item.photographerId : item.clientId;
        return <li key={item.id} className={`group flex items-center gap-1 pr-2 hover:bg-slate-50 ${selectedId === id ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}>
          <Link to={client ? `/client-dashboard?photographer=${encodeURIComponent(id)}` : `/photographer-dashboard?client=${encodeURIComponent(id)}`} aria-current={selectedId === id ? 'page' : undefined} className="flex min-w-0 flex-1 items-center justify-between gap-2 px-4 py-3 text-sm font-medium"><span className="break-words">{name(item)}{item.status === 'deleting' && <span className="mt-1 block text-xs font-normal text-amber-700">Deletion incomplete · retry using trash</span>}</span>{unreadByContact[item.id] > 0 && <span aria-label={`${unreadByContact[item.id]} unread messages`} className="shrink-0 rounded-[4px] bg-blue-600 px-1.5 py-0.5 text-xs text-white">{unreadByContact[item.id]}</span>}</Link>
          <button type="button" aria-label={`Remove ${name(item)} from contacts`} title="Remove contact" onClick={() => { setFailure(''); setRemoving(item); }} className="grid size-8 shrink-0 place-items-center rounded-[4px] text-slate-400 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:hover)]:opacity-0"><Icon name="trash" size={17} /></button>
        </li>;
      })}</ul> : <p className="p-4 text-xs leading-6 text-slate-500">{client ? 'Photographers will appear here after they accept your request.' : 'Clients will appear here after you accept their request.'}</p>}
    </aside>
    <ConfirmDialog open={Boolean(removing)} destructive title="Permanently delete connection?" confirmLabel="Delete connection" busy={busy} error={failure} onConfirm={confirmRemove} onCancel={() => { if (!busy) setRemoving(null); }}>Are you sure you want to permanently delete your connection with {name(removing)}? This removes both of you from each other's contact lists and deletes your shared messages, request history and message read status. This cannot be undone.</ConfirmDialog>
  </>;
}



