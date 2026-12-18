import Icon from './Icon';
import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

function FooterLinks() {
  return <div className="flex flex-col gap-2 py-3 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
    <p>&copy; {new Date().getFullYear()} ShutterShare. All rights reserved.</p>
    <nav aria-label="Legal" className="flex flex-wrap items-center gap-3 sm:justify-end">
      <Link to="/privacy-policy" className="hover:text-slate-900 hover:underline">Privacy Policy</Link>
      <span aria-hidden="true" className="text-slate-400">|</span>
      <Link to="/terms-and-conditions" className="hover:text-slate-900 hover:underline">Terms &amp; Conditions</Link>
    </nav>
  </div>;
}

export default function Footer({ expanded = false }) {
  if (!expanded) return <footer className="border-t border-slate-200 bg-white"><div className="mx-auto w-full max-w-7xl px-5 sm:px-8"><FooterLinks /></div></footer>;
  return (
    <footer className="border-t border-slate-200 bg-white pt-10">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="[&>p]:mt-4 [&>p]:max-w-sm [&>p]:text-sm [&>p]:leading-7 [&>p]:text-slate-600"><Link to="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-slate-900 no-underline" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link><p>A considered space for photography, shared perspectives, and the people behind every image.</p></div>
          <div className="[&>p]:mt-4 [&>p]:text-3xl [&>p]:font-bold [&>p]:leading-snug [&>p]:tracking-tight"><span className="text-[10px] font-semibold uppercase leading-7 tracking-[.18em] text-blue-600">Designed for creative collaboration</span><p>Different perspectives.<br /><span>One shared vision.</span></p></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-6 pb-5 text-xs text-slate-600 [&_svg]:mr-2 [&_svg]:inline-block [&_svg]:align-middle [&_svg]:text-blue-600 [&_svg]:size-4" aria-label="Our focus"><span><Icon name="camera" /> Photography</span><span><Icon name="users" /> Collaboration</span><span><Icon name="blend" /> Perspective</span></div>
        <div className="border-t border-slate-200"><FooterLinks /></div>
      </div>
    </footer>
  );
}
