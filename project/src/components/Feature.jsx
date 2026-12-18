import Icon from './Icon';
const features = [
  { icon: 'contact', title: 'Photographer profiles', text: 'Explore a profile layout that puts a photographer’s approach, details, and availability in context.' },
  { icon: 'images', title: 'Portfolio showcase', text: 'A portfolio experience designed to keep photography at the center, with space for the work to breathe.' },
  { icon: 'heart', title: 'Photo selection', text: 'Preview a collection and selection layout that considers the details of a client’s review process.' },
  { icon: 'panels', title: 'Dedicated workspaces', text: 'Move between dedicated client and photographer views to see the creative journey from both sides.' },
];

export default function Feature() {
  return (
    <section className="bg-slate-50 py-20 sm:py-28" id="features" aria-labelledby="features-heading">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="mb-12 [&_h2]:mt-4 [&_h2]:text-4xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:tracking-tight"><div><span className="text-[10px] font-semibold uppercase leading-7 tracking-[.18em] text-blue-600">A more connected experience</span><h2 id="features-heading">Made for your<br /><span>creative workflow.</span></h2></div></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{features.map(feature => <article className="group cursor-default rounded-[4px] border border-slate-200 bg-white p-7 transition-colors duration-200 hover:border-[#040714] hover:bg-[#040714] hover:text-white hover:[&_p]:text-slate-300 motion-reduce:transition-none [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-7 [&_p]:text-slate-600" key={feature.title}><div className="flex"><span className="grid size-11 shrink-0 place-items-center rounded-[4px] border border-blue-100 bg-blue-50 text-xl text-blue-600 transition-colors group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-blue-300"><Icon name={feature.icon} /></span></div><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div>
      </div>
    </section>
  );
}
