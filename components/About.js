import Image from "next/image";
import { photo, experience, availability, socials } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

const github = socials.find((s) => s.label === "GitHub");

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
          I&apos;m a product engineer with {experience.years} years of experience taking websites and web apps from
          first design to launch, front end and back end, mostly for small businesses: restaurants, cafés, wellness and photography studios, interior designers and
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

      <div className="about__foot">
        <a href={github.href} target="_blank" rel="noopener noreferrer" className="ink">
          More of my code on GitHub <ArrowIcon />
        </a>
        <span className="signature" aria-hidden="true">
          <svg width="22" height="12" viewBox="0 0 22 12" fill="none">
            <path d="M21 6H3m0 0 4-4M3 6l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Jonathan
        </span>
      </div>
    </section>
  );
}
