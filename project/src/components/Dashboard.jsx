import WorkspaceHeader from './WorkspaceHeader';
import Footer from './Footer';

export default function Dashboard() {
  return <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
    <WorkspaceHeader notifications />
    <main className="grid flex-1 place-items-center px-6 py-24"><h1 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">Coming soon</h1></main>
    <Footer />
  </div>;
}
