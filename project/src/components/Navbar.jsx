import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';

export default function Navbar() {
  return (
    <header className="home-header">
      <div className="home-shell home-header-inner">
        <Link to="/" className="home-brand" aria-label="ShutterShare home"><img src={logo} alt="" width="54" height="54" /><span>ShutterShare</span></Link>
        <nav aria-label="Account navigation"><Link to="/login" className="home-button home-login-button">Log in</Link></nav>
      </div>
    </header>
  );
}
