import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="home-hero" aria-labelledby="hero-heading">
      <div className="home-shell home-hero-inner">
        <div className="home-hero-copy">
          <span className="home-eyebrow"><span className="home-status-dot" /> Photography. Collaboration. Perspective.</span>
          <h1 id="hero-heading"><span className="home-hero-lead">Bring every perspective</span><span>into focus.</span></h1>
          <p className="home-hero-description">A considered workspace for photographers and clients. Discover a better way to connect your vision, organize the details, and shape the final story.</p>
          <div className="home-hero-actions"><Link to="/client-dashboard" className="home-button">Explore the workspace</Link></div>
        </div>
      </div>
    </section>
  );
}
