import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Stack from "@/components/Stack";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Header />
      <Sidebar />
      <main className="main">
        <Hero />
        <Work />
        <Stack />
        <About />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
