import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/WorkspaceHeader';
import Footer from '../components/Footer';
import { watchPhotographers } from '../auth/photographers';

export default function ClientDashboard() {
  const [photographers, setPhotographers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setLoading(true); setError('');
    try {
      return watchPhotographers(people => { setPhotographers(people); setLoading(false); }, failure => {
        setPhotographers([]); setLoading(false);
        setError(failure.code === 'permission-denied' ? 'The photographer directory is unavailable. Please contact support to check directory access.' : 'Unable to load photographers. Please try again.');
      });
    } catch { setLoading(false); setError('Unable to load photographers. Please try again.'); }
  }, [attempt]);
  const term = search.trim().toLocaleLowerCase();
  const matches = photographers.filter(person => person.displayName.toLocaleLowerCase().includes(term) || person.email.toLocaleLowerCase().includes(term));
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
    <WorkspaceHeader />
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Photographers</h1>
      <p className="mt-2 text-sm leading-7 text-slate-500">Find a photographer for your next creative project.</p>
      <div className="relative mt-6 max-w-xl">
        <label htmlFor="photographer-search" className="sr-only">Search photographers by name or email</label>
        <i className="bi bi-search pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input id="photographer-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or email" className="min-h-10 w-full rounded-[4px] border border-slate-300 bg-white py-2 pr-12 pl-11 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
      </div>
      {loading ? <p role="status" className="py-12 text-sm text-slate-500">Loading photographers…</p> : error ? <div role="alert" className="mt-6 rounded-[4px] border border-red-200 bg-white p-6 text-sm text-red-700">{error}<button type="button" onClick={() => setAttempt(value => value + 1)} className="ml-3 font-semibold underline">Retry</button></div> : <>
        <p role="status" className="mt-5 text-xs text-slate-500">{matches.length} {matches.length === 1 ? 'photographer' : 'photographers'}{term ? ' found' : ' registered'}</p>
        {matches.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {matches.map(person => <article key={person.id} className="min-w-0">
            <Link to={`/photographers/${encodeURIComponent(person.id)}`} aria-label={`View ${person.displayName}'s details`} className="block h-full rounded-[4px] border border-slate-200 bg-white p-6 transition hover:border-blue-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
            <h2 className="break-words text-lg font-semibold">{person.displayName}</h2>
            <div className="mt-4 flex flex-wrap gap-2">{person.eventTypes?.length ? person.eventTypes.map(tag => <span key={tag} className="rounded-[4px] border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{tag}</span>) : <span className="text-xs text-slate-400">No event types added</span>}</div>
            <p className={`mt-5 inline-flex items-center gap-2 text-xs font-medium ${person.isAvailable ? 'text-emerald-700' : 'text-slate-500'}`}><span className={`size-2 rounded-[4px] ${person.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`} />{person.isAvailable ? 'Available' : 'Not available'}</p>
            </Link>
          </article>)}
        </div> : <div className="mt-6 rounded-[4px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><h2 className="text-lg font-semibold">{term ? 'No matching photographers' : 'No photographers yet'}</h2><p className="mt-2 text-sm text-slate-500">{term ? 'Try another name or email address.' : 'Registered photographers will appear here.'}</p>{term && <button type="button" className="mt-5 text-sm font-semibold text-blue-600 hover:underline" onClick={() => setSearch('')}>Clear search</button>}</div>}
      </>}
    </main><Footer />
  </div>;
}
