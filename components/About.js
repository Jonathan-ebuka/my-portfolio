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
          I&apos;m a product engineer with {experience.years} years of experience taking websites and apps from first
          design to launch, front end and back end, mostly for small businesses.
        </p>
        <p>
          I build with React, Next.js and TypeScript, use Node.js, Supabase or Firebase behind them, and wire in AI
          where it helps.
        </p>
        <p>
          I care most about the finish: fast, clear on a phone, as considered as the brand behind it. {availability}.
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
