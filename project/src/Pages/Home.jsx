import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Feature from '../components/Feature';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="bg-white text-slate-900" id="top">
      <a className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[4px] focus:bg-white focus:p-3" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content"><Hero /><About /><Feature /></main>
      <Footer expanded />
    </div>
  );
}
