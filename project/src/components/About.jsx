const perspectives = [
  { icon: 'bi-camera', title: 'For photographers', text: 'A dedicated perspective on your profile, portfolio, and client collections.' },
  { icon: 'bi-person', title: 'For clients', text: 'A clear view of photographer discovery, project details, and image selection.' },
  { icon: 'bi-intersect', title: 'For the creative process', text: 'A connected experience, from the first conversation to the final favorites.' },
];

export default function About() {
  return (
    <section className="home-about home-section" id="about" aria-labelledby="about-heading">
      <div className="home-shell">
        <span className="home-eyebrow">About ShutterShare</span>
        <div className="home-about-inner">
        <div className="home-about-copy"><h2 id="about-heading">Great images begin<br />with a shared<br /><span>understanding.</span></h2><p>Photography is more than the moment a shutter clicks. It is the ideas, decisions, and people that bring a story to life.</p><p>ShutterShare explores a more thoughtful way for photographers and clients to work together, with dedicated spaces for each side of the creative journey.</p></div>
        <div className="home-perspectives">{perspectives.map(item => <article className="home-perspective" key={item.title}><span className="home-feature-icon"><i className={'bi ' + item.icon} aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
        </div>
      </div>
    </section>
  );
}
