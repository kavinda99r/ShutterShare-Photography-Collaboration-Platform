const features = [
  { icon: 'bi-person-bounding-box', title: 'Profiles with perspective', text: 'Explore a profile layout that puts a photographer’s approach, details, and availability in context.' },
  { icon: 'bi-images', title: 'Work that speaks for itself', text: 'A portfolio experience designed to keep photography at the center, with space for the work to breathe.' },
  { icon: 'bi-heart', title: 'A clearer path to favorites', text: 'Preview a collection and selection layout that considers the details of a client’s review process.' },
  { icon: 'bi-layout-split', title: 'A workspace for each role', text: 'Move between dedicated client and photographer views to see the creative journey from both sides.' },
];

export default function Feature() {
  return (
    <section className="home-features home-section" id="features" aria-labelledby="features-heading">
      <div className="home-shell">
        <div className="home-section-heading"><div><span className="home-eyebrow">A more connected experience</span><h2 id="features-heading">Made for your<br /><span>creative workflow.</span></h2></div></div>
        <div className="home-feature-grid">{features.map(feature => <article className="home-feature-card" key={feature.title}><div className="home-feature-top"><span className="home-feature-icon"><i className={'bi ' + feature.icon} aria-hidden="true" /></span></div><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div>
      </div>
    </section>
  );
}
