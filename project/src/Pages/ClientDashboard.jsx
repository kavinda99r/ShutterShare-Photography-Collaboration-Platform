import Icon from '../components/Icon';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import WorkspaceHeader from '../components/WorkspaceHeader';
import Footer from '../components/Footer';
import { watchPhotographers } from '../auth/photographers';
import ContactsSidebar from '../components/ContactsSidebar';
import PhotographerDetails from './PhotographerDetails';
import ContactWorkspace from '../components/ContactWorkspace';

export default function ClientDashboard() {
  const [params] = useSearchParams();
  const selectedId = params.get('photographer');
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
    <WorkspaceHeader notifications />
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <ContactsSidebar role="client" selectedId={selectedId} />
      <div className="min-w-0">
      {selectedId ? <ContactWorkspace key={selectedId} peerId={selectedId} role="client"><PhotographerDetails embedded selectedId={selectedId} /></ContactWorkspace> : <>
      <h1 className="text-3xl font-semibold tracking-tight">Photographers</h1>
      <p className="mt-2 text-sm leading-7 text-slate-500">Find a photographer for your next creative project.</p>
      <div className="relative mt-6 max-w-xl">
        <label htmlFor="photographer-search" className="sr-only">Search photographers by name or email</label>
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
        <input id="photographer-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or email" className="min-h-10 w-full rounded-[4px] border border-slate-300 bg-white py-2 pr-12 pl-11 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
      </div>
      {loading ? <p role="status" className="py-12 text-sm text-slate-500">Loading photographers…</p> : error ? <div role="alert" className="mt-6 rounded-[4px] border border-red-200 bg-white p-6 text-sm text-red-700">{error}<button type="button" onClick={() => setAttempt(value => value + 1)} className="ml-3 font-semibold underline">Retry</button></div> : <>
        <p role="status" className="mt-5 text-xs text-slate-500">{matches.length} {matches.length === 1 ? 'photographer' : 'photographers'}{term ? ' found' : ' registered'}</p>
        {matches.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map(person => <article key={person.id} className="min-w-0">
            <Link to={`?photographer=${encodeURIComponent(person.id)}`} aria-label={`View ${person.displayName}'s details`} className="block h-full cursor-pointer rounded-[4px] border border-slate-200 bg-white p-4 text-left transition duration-150 hover:border-blue-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
            <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[4px] bg-slate-100 text-sm font-semibold tracking-wide text-slate-600">{person.displayName.trim().split(/\s+/).filter(Boolean).filter((_, index, parts) => index === 0 || index === parts.length - 1).map(part => Array.from(part)[0]).join('').toLocaleUpperCase() || 'P'}</span>
            <div className="min-w-0">
            <h2 className="break-words text-base font-semibold leading-6">{person.displayName}</h2>
            <p className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${person.isAvailable ? 'text-emerald-700' : 'text-slate-500'}`}><span className={`size-2 rounded-[4px] ${person.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`} />{person.isAvailable ? 'Available' : 'Not available'}</p>
            </div>
            </div>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]" title={person.eventTypes?.join(' | ')}>{person.eventTypes?.length ? person.eventTypes.join(' | ') : 'No event types added'}</p>
            </Link>
          </article>)}
        </div> : <div className="mt-6 rounded-[4px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><h2 className="text-lg font-semibold">{term ? 'No matching photographers' : 'No photographers yet'}</h2><p className="mt-2 text-sm text-slate-500">{term ? 'Try another name or email address.' : 'Registered photographers will appear here.'}</p>{term && <button type="button" className="mt-5 text-sm font-semibold text-blue-600 hover:underline" onClick={() => setSearch('')}>Clear search</button>}</div>}
      </>}
      </>}
      </div>
      </div>
    </main><Footer />
  </div>;
}


