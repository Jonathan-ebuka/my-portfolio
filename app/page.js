import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { music } from "@/components/data";
import { getPlaylist } from "@/lib/playlist";

export default async function Page() {
  const playlist = await getPlaylist(music.spotifyPlaylist);

  return (
    <>
      <Header playlist={playlist} />
      <Sidebar />
      <main className="main">
        <Hero />
        <Work />
        <Projects />
        <Stack />
        <About />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
