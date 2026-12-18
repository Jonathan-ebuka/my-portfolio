// ARCHIVED: part of the old portfolio design (Dec 2026). Not used by the site.
// Kept for reference only; see archive/old-design/README.md.

import Marquee from "@/components/Marquee";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import SmoothScroll from "@/components/SmoothScroll";

export default function Page() {
  return (
    <>
      <Marquee />
      <Header />
      <main>
        <Hero />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer />
      <RevealObserver />
      <SmoothScroll />
    </>
  );
}
