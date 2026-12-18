import { useSearchParams } from 'react-router-dom';
import WorkspaceHeader from '../components/WorkspaceHeader';
import Footer from '../components/Footer';
import ContactsSidebar from '../components/ContactsSidebar';
import { useContacts } from '../auth/ContactsContext';
import ContactWorkspace from '../components/ContactWorkspace';
import { visibleContact } from '../auth/contacts';

export default function PhotographerDashboard() {
  const [params] = useSearchParams();
  const selectedId = params.get('client');
  const { requests, loading, error } = useContacts();
  const contact = requests.find(item => item.clientId === selectedId && visibleContact(item, 'photographer'));
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
    <WorkspaceHeader notifications />
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ContactsSidebar role="photographer" selectedId={selectedId} />
        <section className={selectedId && contact ? 'min-w-0' : 'min-w-0 rounded-[4px] border border-slate-200 bg-white p-6 sm:p-8'}>
          {selectedId ? <>
            {loading ? <p className="mt-6 text-sm text-slate-500">Loading client…</p> : contact ? <ContactWorkspace key={selectedId} peerId={selectedId} role="photographer">
              <h1 className="mt-6 text-2xl font-semibold">{contact.clientName}</h1>
              <p className="mt-2 text-xs font-medium text-emerald-700">Contacted client</p>
              <dl className="mt-6 grid gap-5 text-sm"><div><dt className="text-xs text-slate-500">Email address</dt><dd className="mt-2 break-all">{contact.clientEmail}</dd></div><div><dt className="text-xs text-slate-500">Phone number</dt><dd className="mt-2">{contact.clientPhone || 'Not provided'}</dd></div></dl>
            </ContactWorkspace> : <p className="mt-6 text-sm text-slate-500">{error || 'This client is not in your accepted contacts.'}</p>}
          </> : <>
            <h1 className="text-2xl font-semibold">Photographer dashboard</h1>
            <p className="mt-3 text-sm leading-7 text-slate-500">Review new client requests using the notification bell. Accepted clients appear on the left.</p>
          </>}
        </section>
      </div>
    </main><Footer />
  </div>;
}
