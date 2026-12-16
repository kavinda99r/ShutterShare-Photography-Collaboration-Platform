import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { savePhotographerDetails, saveAvailability } from '../auth/photographerDetails';

const input = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:opacity-60';
const suggestions = ['Weddings', 'Birthdays', 'Portraits', 'Corporate', 'Graduations', 'Engagements'];
export default function PhotographerProfileEditor() {
  const { user, refresh } = useAuth();
  const [phone, setPhone] = useState(user.phone || '');
  const [tags, setTags] = useState(user.eventTypes || []);
  const [tagInput, setTagInput] = useState('');
  const [brief, setBrief] = useState(user.briefDescription || '');
  const [details, setDetails] = useState(user.detailedDescription || '');
  const [available, setAvailable] = useState(user.isAvailable === true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tagError, setTagError] = useState('');
  function addTag(value) {
    const tag = value.trim();
    if (!tag) return;
    if (tag.length > 30 || tags.length >= 10) { setTagError('Add up to 10 event types, each up to 30 characters.'); return; }
    if (tags.some(existing => existing.toLowerCase() === tag.toLowerCase())) { setTagError('That event type is already added.'); return; }
    setTags(current => [...current, tag]); setTagInput(''); setTagError('');
  }
  async function toggleAvailability() {
    if (busy) return;
    const next = !available;
    setBusy('availability'); setError(''); setNotice('');
    try { await saveAvailability(user.uid, next); setAvailable(next); setNotice(next ? 'You are now available for bookings.' : 'You are now marked as not available.'); await refresh(); }
    catch { setError('Unable to save availability. Please try again.'); }
    finally { setBusy(''); }
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (tagInput.trim()) { setTagError('Add the event type with the Add button before saving.'); return; }
    setBusy('details'); setError(''); setNotice('');
    try {
      await savePhotographerDetails(user.uid, { phone, eventTypes: tags, briefDescription: brief, detailedDescription: details });
      setNotice('Your photographer details have been saved.'); await refresh();
    } catch (failure) { setError(failure.code === 'permission-denied' ? 'Unable to save your profile. Please contact support to check profile access.' : failure.message || 'Unable to save your details. Please try again.'); }
    finally { setBusy(''); }
  }
  return <section aria-label="Photography profile" className="mt-6">
      <h2 className="text-xl font-semibold">Your photography profile</h2>
      <p className="mt-2 text-sm leading-7 text-slate-500">Share your specialties, package information and availability with clients.</p>
      {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="photography-details-title">
          <h2 id="photography-details-title" className="text-lg font-semibold">Your photography details</h2>
          <form className="mt-6" onSubmit={submit} aria-busy={busy === 'details'}>
            <fieldset disabled={Boolean(busy)} className="space-y-6">
              <div><label htmlFor="phone" className="text-sm font-medium">Phone number</label><input id="phone" type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} maxLength={25} placeholder="e.g. +94 77 123 4567" className={input} /></div>
              <div>
                <label htmlFor="event-type" className="text-sm font-medium">Event types</label>
                <p id="event-type-help" className="mt-1 text-xs leading-6 text-slate-500">Add up to 10 specialties. These tags appear on your client-facing card.</p>
                <div className="mt-3 flex flex-wrap gap-2" aria-label="Selected event types">{tags.map(tag => <span key={tag} className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 py-1 pl-3 pr-1 text-xs font-medium text-blue-700">{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => { setTags(current => current.filter(item => item !== tag)); setTagError(''); }} className="grid size-7 place-items-center rounded-full hover:bg-blue-100">×</button></span>)}</div>
                <div className="flex gap-2"><input id="event-type" value={tagInput} onChange={event => setTagInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTag(tagInput); } }} maxLength={30} aria-describedby="event-type-help" placeholder="Add an event type" className={input} /><button type="button" onClick={() => addTag(tagInput)} className="mt-2 rounded-lg border border-slate-300 px-5 text-sm font-medium hover:bg-slate-50">Add</button></div>
                {tagError && <p role="alert" className="mt-2 text-xs text-red-700">{tagError}</p>}
                <div className="mt-3 flex flex-wrap gap-2" aria-label="Suggested event types">{suggestions.filter(tag => !tags.some(current => current.toLowerCase() === tag.toLowerCase())).map(tag => <button key={tag} type="button" onClick={() => addTag(tag)} className="rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-xs text-slate-500 hover:border-blue-400 hover:text-blue-600">+ {tag}</button>)}</div>
              </div>
              <div><label htmlFor="brief-description" className="text-sm font-medium">Brief introduction</label><input id="brief-description" value={brief} onChange={event => setBrief(event.target.value)} maxLength={180} placeholder="Describe your photography in one sentence" className={input} aria-describedby="brief-help" /><p id="brief-help" className="mt-1 text-xs text-slate-400">One sentence · {brief.length}/180 characters</p></div>
              <div><label htmlFor="detailed-description" className="text-sm font-medium">Packages and detailed description</label><textarea id="detailed-description" value={details} onChange={event => setDetails(event.target.value)} maxLength={6000} rows={8} placeholder="Describe your packages, pricing, coverage, delivery times and other details." className={`${input} min-h-44 resize-y leading-7`} /><p className="mt-1 text-xs text-slate-400">{details.length}/6,000 characters</p></div>
              <button type="submit" className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy === 'details' ? 'Saving…' : 'Save details'}</button>
            </fieldset>
          </form>
        </section>
        <aside className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="availability-title">
          <h2 id="availability-title" className="text-lg font-semibold">Availability</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Let clients know if you’re accepting new bookings.</p>
          <div className="mt-5 flex items-center justify-between gap-4"><span className={`text-sm font-medium ${available ? 'text-emerald-700' : 'text-slate-500'}`}>{available ? 'Available' : 'Not available'}</span><button type="button" role="switch" aria-label="Available for bookings" aria-checked={available} disabled={Boolean(busy)} onClick={toggleAvailability} className={`relative h-7 w-12 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:opacity-50 ${available ? 'bg-emerald-500' : 'bg-slate-300'}`}><span className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-transform ${available ? 'left-1 translate-x-5' : 'left-1'}`} /></button></div>
          <p className="mt-4 text-xs leading-6 text-slate-400">Availability saves immediately. Use Save details for the rest of your profile.</p>
        </aside>
      </div>
  </section>;
}
