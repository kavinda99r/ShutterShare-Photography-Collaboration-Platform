import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Feature from '../components/Feature';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="home-page" id="top">
      <a className="home-skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content"><Hero /><About /><Feature /></main>
      <Footer expanded />
    </div>
  );
}
