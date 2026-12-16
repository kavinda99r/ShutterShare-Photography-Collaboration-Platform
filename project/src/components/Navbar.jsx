import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 flex min-h-20 items-center justify-between gap-5">
        <Link to="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-slate-900 no-underline" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link>
        <nav aria-label="Account navigation"><Link to="/login" className="inline-flex items-center justify-center rounded-full bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">Log in</Link></nav>
      </div>
    </header>
  );
}
