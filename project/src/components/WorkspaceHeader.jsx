import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

export default function WorkspaceHeader() {
  return <header className="border-b border-slate-200 bg-white">
    <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
    <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900"><img src={logo} alt="" width="48" height="48" /><span>ShutterShare</span></div>
    <Link to="/profile" aria-label="Your profile" className="grid size-11 place-items-center rounded-[4px] border border-blue-100 bg-blue-50 text-xl text-blue-700 transition hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"><i className="bi bi-person" aria-hidden="true" /></Link>
    </div>
  </header>;
}
