import { useState } from 'react';
import { useContacts } from '../auth/ContactsContext';
import { sendContactRequest } from '../auth/contacts';
import { toast } from './Toasts';

export default function ContactRequestButton({ photographer }) {
  const { user, requests, loading, error } = useContacts();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  if (user?.role !== 'client') return null;
  const request = requests.find(item => item.photographerId === photographer.id);
  if (request?.status === 'accepted') return null;
  const unavailable = request?.clientDeleted || request?.photographerDeleted;
  const label = unavailable ? 'Account unavailable' : request?.status === 'accepted' ? 'Contacted photographer' : request?.status === 'declined' ? 'Request declined' : request?.status === 'pending' || sent ? 'Request pending' : busy ? 'Sending request…' : 'Contact photographer';
  async function send() {
    if (busy || sent || request) return;
    setBusy(true);
    try { await sendContactRequest(photographer.id); setSent(true); toast.success(`Your contact request was sent to ${photographer.displayName}.`, 'Request sent'); }
    catch (failure) { toast.error(failure.code === 'permission-denied' ? 'Unable to send this contact request. Please try again or contact support.' : failure.message || 'Unable to send your request. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="mt-6"><button type="button" onClick={send} disabled={busy || loading || Boolean(error) || Boolean(request) || sent} className="min-h-10 rounded-[4px] bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{loading ? 'Checking request…' : label}</button>{error && <p className="mt-2 text-xs text-red-700">Contact requests are unavailable. Please try again later.</p>}</div>;
}
