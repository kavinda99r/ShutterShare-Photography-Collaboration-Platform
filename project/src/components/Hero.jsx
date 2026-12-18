import { Link } from 'react-router-dom';
import hero from '../Assets/hero-camera.jpg';

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 py-28 text-center text-white sm:py-40" aria-labelledby="hero-heading">
      <img src={hero} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-30" />
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 relative">
        <div className="mx-auto max-w-4xl">
          <span className="text-[10px] font-semibold uppercase leading-7 tracking-[.18em] text-blue-600"><span className="mr-2 inline-block size-1.5 rounded-[4px] bg-blue-400" /> Photography. Collaboration. Perspective.</span>
          <h1 className="my-6 text-4xl font-semibold leading-tight tracking-tighter sm:text-6xl lg:text-7xl" id="hero-heading"><span className="block">Bring every perspective</span><span>into focus.</span></h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-200">A considered workspace for photographers and clients. Discover a better way to connect your vision, organize the details, and shape the final story.</p>
          <div className="mt-8 flex justify-center"><Link to="/client-dashboard" className="inline-flex items-center justify-center rounded-[4px] bg-blue-600 min-h-10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">Explore the workspace</Link></div>
        </div>
      </div>
    </section>
  );
}
