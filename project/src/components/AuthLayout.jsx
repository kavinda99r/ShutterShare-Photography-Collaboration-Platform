import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';
import photograph from '../Assets/hero-photographer.jpg';

export default function AuthLayout({ title, description, children, signup = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <a href="#account-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:p-3">Skip to form</a>
      <header className="mx-auto flex w-full max-w-[68rem] items-center justify-between gap-5 px-5 py-5 sm:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-slate-900 no-underline" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link>
        <Link to="/" className="text-xs font-medium text-slate-600 hover:text-blue-600"><i className="bi bi-house" aria-hidden="true" /> Back to home</Link>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-5 py-8 sm:px-8" id="account-main">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[4px] border border-slate-200 bg-white shadow-sm md:grid-cols-[.85fr_1.15fr]">
          <aside className="relative isolate hidden flex-col justify-between gap-16 overflow-hidden bg-slate-900 p-10 text-white md:flex" aria-label="Photography and collaboration">
            <img src={photograph} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-25" />
            <div className="flex items-center gap-2 text-xs"><span className="size-1.5 rounded-[4px] bg-blue-400" /> A shared perspective</div>
            <div className="[&_h2]:mt-4 [&_h2]:text-4xl [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:mt-6 [&_p]:text-sm [&_p]:leading-7 [&_p]:text-slate-200"><span className="text-[10px] font-semibold uppercase leading-7 tracking-[.16em] text-blue-600">Your creative journey</span><h2>{signup ? <>A new perspective.<br />A shared beginning.</> : <>Great work starts<br />with a connection.</>}</h2><p>A space for the people, ideas, and moments behind every photograph.</p></div>
            <div className="flex items-center gap-3 border-t border-white/20 pt-6 text-xs text-slate-200"><i className="bi bi-camera" aria-hidden="true" /><span>Photography. Collaboration. Perspective.</span></div>
          </aside>
          <section className="px-6 py-10 sm:px-12" aria-labelledby="account-title">
            <div className="mx-auto max-w-md [&>h1]:my-3 [&>h1]:text-3xl [&>h1]:font-semibold [&>h1]:tracking-tight">
              <span className="text-[10px] font-semibold uppercase leading-7 tracking-[.16em] text-blue-600">{signup ? 'Join ShutterShare' : 'Your workspace awaits'}</span>
              <h1 id="account-title">{title}</h1>
              <p className="mb-7 text-sm leading-7 text-slate-500">{description}</p>
              {children}
              <p className="mt-6 text-center text-sm text-slate-500 [&_a]:ml-1 [&_a]:font-semibold [&_a]:text-blue-600">{signup ? 'Already have an account?' : 'New to ShutterShare?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link></p>
            </div>
          </section>
        </div>
      </main>
      <footer className="px-5 py-6 text-center text-xs text-slate-500">&copy; {new Date().getFullYear()} ShutterShare. All rights reserved.</footer>
    </div>
  );
}
