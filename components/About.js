import Image from "next/image";
import { photo, experience, availability } from "@/components/data";

export default function About() {
  return (
    <section className="block" id="about">
      <h2 className="with-photo">
        A little about me.
        <Image src={photo} alt="Jonathan" className="about__photo" sizes="64px" />
      </h2>
      <p className="sub">Who I am, and how I like to work.</p>

      <div className="prose">
        <p>
          I&apos;m a front-end developer with {experience.years} years of experience building websites and web apps,
          mostly for small businesses: restaurants, cafés, wellness and photography studios, interior designers and
          online shops.
        </p>
        <p>
          I work in HTML, CSS, JavaScript, TypeScript, React and Next.js, and reach for Node.js, Supabase or Firebase
          when a project needs a back end. Lately I&apos;ve been building with AI too: wiring AI APIs into products,
          building agents and automating the boring parts of a workflow.
        </p>
        <p>
          What I care about most is the finish: pages that load fast, read clearly on a phone, and feel as considered
          as the brand behind them. {availability}.
        </p>
      </div>
    </section>
  );
}
