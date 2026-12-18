import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { watchPhotographer } from '../auth/photographers';
import WorkspaceHeader from '../components/WorkspaceHeader';
import Footer from '../components/Footer';
import ContactRequestButton from '../components/ContactRequestButton';

export default function PhotographerDetails({ embedded = false, selectedId }) {
  const params = useParams();
  const photographerId = selectedId || params.photographerId;
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setLoading(true); setError(''); setPerson(null);
    const fail = failure => {
      setLoading(false); setPerson(null);
      setError(failure.code === 'permission-denied' ? 'This photographer is unavailable or you do not have access to this profile.' : 'Unable to load this photographer. Please try again.');
    };
    try { return watchPhotographer(photographerId, value => { setPerson(value); setLoading(false); }, fail); }
    catch (failure) { fail(failure); }
  }, [photographerId, attempt]);
  const content = <>
      {!embedded && <Link to="/client-dashboard" className="text-sm font-medium text-blue-600 hover:underline">Back to dashboard</Link>}
      {loading ? <p role="status" className="py-12 text-sm text-slate-500">Loading photographer details…</p> : error ? <div role="alert" className="mt-6 rounded-[4px] border border-red-200 bg-white p-6 text-sm text-red-700">{error}<button type="button" onClick={() => setAttempt(value => value + 1)} className="ml-3 font-semibold underline">Retry</button></div> : !person ? <section className="mt-6 rounded-[4px] border border-slate-200 bg-white p-8"><h1 className="text-2xl font-semibold">Photographer unavailable</h1><p className="mt-3 text-sm text-slate-500">This profile may have been removed.</p></section> : <>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="break-words text-3xl font-semibold tracking-tight">{person.displayName}</h1>
          <span className={`inline-flex items-center gap-2 rounded-[4px] px-3 py-1.5 text-xs font-medium ${person.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}><span className={`size-2 rounded-[4px] ${person.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`} />{person.isAvailable ? 'Available' : 'Not available'}</span>
        </div>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          <section className="min-w-0 rounded-[4px] border border-slate-200 bg-white p-6" aria-labelledby="contact-title">
            <h2 id="contact-title" className="text-lg font-semibold">Contact & specialties</h2>
            <dl className="mt-5 space-y-5 text-sm">
              <div><dt className="text-xs text-slate-500">Email address</dt><dd className="mt-1 [overflow-wrap:anywhere]">{person.email || 'Not provided'}</dd></div>
              <div><dt className="text-xs text-slate-500">Phone number</dt><dd className="mt-1 [overflow-wrap:anywhere]">{person.phone || 'Not provided'}</dd></div>
              <div><dt className="text-xs text-slate-500">Event types</dt><dd className="mt-2 flex flex-wrap gap-2">{person.eventTypes.length ? person.eventTypes.map(tag => <span key={tag} className="rounded-[4px] border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">{tag}</span>) : <span className="text-slate-400">No event types added</span>}</dd></div>
            </dl>
            <ContactRequestButton key={person.id} photographer={person} />
          </section>
          <div className="grid min-w-0 gap-6">
            <section className="rounded-[4px] border border-slate-200 bg-white p-6" aria-labelledby="introduction-title"><h2 id="introduction-title" className="text-lg font-semibold">Brief introduction</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600 [overflow-wrap:anywhere]">{person.briefDescription || 'No introduction added yet.'}</p></section>
            <section className="rounded-[4px] border border-slate-200 bg-white p-6" aria-labelledby="packages-title"><h2 id="packages-title" className="text-lg font-semibold">Packages & details</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-slate-600 [overflow-wrap:anywhere]">{person.detailedDescription || 'No package details added yet.'}</p></section>
          </div>
        </div>
      </>}
  </>;
  if (embedded) return <section className="min-w-0" aria-label="Photographer details">{content}</section>;
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900"><WorkspaceHeader notifications /><main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{content}</main><Footer /></div>;
}
