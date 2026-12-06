import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

export default function AuthLayout({ title, description, children, signup = false }) {
  return (
    <div className="account-page">
      <a href="#account-main" className="account-skip-link">Skip to form</a>
      <header className="account-header">
        <Link to="/" className="home-brand" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link>
        <Link to="/" className="account-home-link"><i className="bi bi-house" aria-hidden="true" /> Back to home</Link>
      </header>
      <main className="account-main" id="account-main">
        <div className="account-shell">
          <aside className="account-story" aria-label="Photography and collaboration">
            <div className="account-story-top"><span className="account-story-dot" /> A shared perspective</div>
            <div className="account-story-copy"><span className="account-eyebrow">Your creative journey</span><h2>{signup ? <>A new perspective.<br />A shared beginning.</> : <>Great work starts<br />with a connection.</>}</h2><p>A space for the people, ideas, and moments behind every photograph.</p></div>
            <div className="account-story-bottom"><i className="bi bi-camera" aria-hidden="true" /><span>Photography. Collaboration. Perspective.</span></div>
          </aside>
          <section className="account-form-panel" aria-labelledby="account-title">
            <div className="account-form-content">
              <span className="account-eyebrow">{signup ? 'Join ShutterShare' : 'Your workspace awaits'}</span>
              <h1 id="account-title">{title}</h1>
              <p className="account-description">{description}</p>
              {children}
              <p className="account-switch">{signup ? 'Already have an account?' : 'New to ShutterShare?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link></p>
              <div className="account-preview" role="note">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <div><strong>Currently in preview</strong><p>Account access is unavailable during maintenance. You can still explore the dashboards.</p><div className="account-preview-links"><Link to="/client-dashboard">Preview client dashboard</Link><Link to="/photographer-dashboard">Preview photographer dashboard</Link></div></div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <footer className="account-footer">&copy; {new Date().getFullYear()} ShutterShare. All rights reserved.</footer>
    </div>
  );
}
