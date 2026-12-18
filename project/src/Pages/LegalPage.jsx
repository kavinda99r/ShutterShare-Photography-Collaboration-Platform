import { Link } from 'react-router-dom';
import { useAuth, dashboardPath } from '../auth/AuthContext';
import Navbar from '../components/Navbar';
import WorkspaceHeader from '../components/WorkspaceHeader';
import Footer from '../components/Footer';

export default function LegalPage({ title }) {
  const { user } = useAuth();
  return <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
    {user ? <WorkspaceHeader /> : <Navbar />}
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
      <Link to={user ? dashboardPath(user.role) : '/'} className="text-sm font-medium text-blue-600 hover:underline">{user ? 'Back to dashboard' : 'Back to home'}</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-4 text-sm leading-7 text-slate-500">This document has not been published yet.</p>
    </main>
    <Footer />
  </div>;
}
