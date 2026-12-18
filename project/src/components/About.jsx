const perspectives = [
  { icon: 'bi-camera', title: 'For photographers', text: 'A dedicated perspective on your profile, portfolio, and client collections.' },
  { icon: 'bi-person', title: 'For clients', text: 'A clear view of photographer discovery, project details, and image selection.' },
  { icon: 'bi-intersect', title: 'For the creative process', text: 'A connected experience, from the first conversation to the final favorites.' },
];

export default function About() {
  return (
    <section className="bg-white py-20 sm:py-28" id="about" aria-labelledby="about-heading">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <span className="text-[10px] font-semibold uppercase leading-7 tracking-[.18em] text-blue-600">About ShutterShare</span>
        <div className="mt-6 grid gap-12 md:grid-cols-2 md:gap-24">
        <div className="[&_h2]:mb-6 [&_h2]:text-4xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-tight [&_p]:mb-4 [&_p]:max-w-md [&_p]:text-base [&_p]:leading-8 [&_p]:text-slate-600"><h2 id="about-heading">Great images begin<br />with a shared<br /><span>understanding.</span></h2><p>Photography is more than the moment a shutter clicks. It is the ideas, decisions, and people that bring a story to life.</p><p>ShutterShare explores a more thoughtful way for photographers and clients to work together, with dedicated spaces for each side of the creative journey.</p></div>
        <div className="space-y-9">{perspectives.map(item => <article className="flex gap-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:max-w-sm [&_p]:text-sm [&_p]:leading-7 [&_p]:text-slate-600" key={item.title}><span className="grid size-11 shrink-0 place-items-center rounded-[4px] border border-blue-100 bg-blue-50 text-xl text-blue-600"><i className={'bi ' + item.icon} aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
        </div>
      </div>
    </section>
  );
}
