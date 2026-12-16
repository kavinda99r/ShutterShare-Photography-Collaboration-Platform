import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

export default function Footer({ expanded = false }) {
  if (!expanded) return <footer className="border-t border-slate-200 bg-white px-6 py-5 text-center text-xs leading-6 text-slate-500"><p>&copy; {new Date().getFullYear()} ShutterShare. Made for creative collaboration.</p></footer>;
  return (
    <footer className="border-t border-slate-200 bg-white pt-16">
      <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="[&>p]:mt-4 [&>p]:max-w-sm [&>p]:text-sm [&>p]:leading-7 [&>p]:text-slate-600"><Link to="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-slate-900 no-underline" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link><p>A considered space for photography, shared perspectives, and the people behind every image.</p></div>
          <div className="[&>p]:mt-4 [&>p]:text-3xl [&>p]:leading-snug [&>p]:tracking-tight"><span className="text-[10px] font-semibold uppercase leading-7 tracking-[.18em] text-blue-600">Designed for creative collaboration</span><p>Different perspectives.<br /><span>One shared vision.</span></p></div>
        </div>
        <div className="mt-10 flex flex-wrap gap-6 pb-8 text-xs text-slate-600 [&_i]:mr-2 [&_i]:text-blue-600" aria-label="Our focus"><span><i className="bi bi-camera" aria-hidden="true" /> Photography</span><span><i className="bi bi-people" aria-hidden="true" /> Collaboration</span><span><i className="bi bi-intersect" aria-hidden="true" /> Perspective</span></div>
        <div className="border-t border-slate-200 py-6 text-center text-xs text-slate-500"><span>&copy; {new Date().getFullYear()} ShutterShare. All rights reserved.</span></div>
      </div>
    </footer>
  );
}
