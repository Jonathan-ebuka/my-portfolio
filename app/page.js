import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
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
        <Stack />
        <About />
        {/* the closing screen: the contact section and the footer share one
            screen, with the stickers raining down across both */}
        <div className="finale-wrap">
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}
