import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { saveAccountDetails } from '../auth/accountDetails';
import { toast } from './Toasts';

const input = 'mt-1.5 min-h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:opacity-60';
export default function AccountDetailsEditor({ disabled = false }) {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user.displayName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [saved, setSaved] = useState({ name: (user.displayName || '').trim(), phone: (user.phone || '').trim() });
  const [saving, setSaving] = useState(false);
  const changed = name.trim() !== saved.name || phone.trim() !== saved.phone;
  async function submit(event) {
    event.preventDefault();
    if (saving || !changed || disabled || user.deletionPending) return;
    const values = { displayName: name.trim(), phone: phone.trim() };
    setSaving(true);
    try {
      await saveAccountDetails(user.uid, values);
      setSaved({ name: values.displayName, phone: values.phone });
      setName(values.displayName); setPhone(values.phone);
      await refresh(); toast.success('Your account details have been saved.', 'Changes saved');
    }
    catch (failure) { toast.error(failure.code === 'permission-denied' ? 'Unable to save account details. Please contact support to check account access.' : failure.message || 'Unable to save account details.'); }
    finally { setSaving(false); }
  }
  return <section className="max-w-3xl" aria-labelledby="account-details-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="account-details-title" className="text-xl font-semibold">Account details</h2>
    </div>
    <form onSubmit={submit} onKeyDown={event => { if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault(); }} aria-busy={saving} className="mt-4">
      <fieldset disabled={disabled || saving || user.deletionPending} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="account-name" className="text-sm font-medium">Name</label><div className="relative"><input id="account-name" value={name} onChange={event => { setName(event.target.value); }} minLength={2} maxLength={80} autoComplete="name" required className={input} /></div></div>
        <div><span className="text-sm font-medium">Email address</span><p className="mt-3 break-all text-sm text-slate-600">{user.email}</p></div>
        <div><span className="text-sm font-medium">Account type</span><p className="mt-3 text-sm text-slate-600">{user.role === 'photographer' ? 'Photographer' : 'Client'}</p></div>
        <div className="sm:col-span-2"><label htmlFor="account-phone" className="text-sm font-medium">Phone number</label><div className="relative"><input id="account-phone" type="tel" autoComplete="tel" value={phone} onChange={event => { setPhone(event.target.value); }} maxLength={25} placeholder="e.g. +94 77 123 4567" className={input} /></div></div>
        <div className="sm:col-span-2">
          {!user.deletionPending && <button type="submit" disabled={!changed || saving} className="rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Saving…' : 'Save Changes'}</button>}
        </div>
      </fieldset>
    </form>
  </section>;
}
