import Image from "next/image";
import { photo, socials } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

const github = socials.find((s) => s.label === "GitHub");

export default function About() {
  return (
    <section className="block" id="about">
      <h2 className="with-photo">
        A little about me.
        <Image src={photo} alt="Jonathan" className="about__photo" sizes="64px" />
      </h2>
      <p className="sub">The short version.</p>

      <div className="prose">
        <p>
          I&apos;m Jonathan, a product engineer in Lagos. I turn rough ideas into finished products, designed, built
          and shipped by one pair of hands.
        </p>
        <p>
          Four years in, I still sweat the small stuff. I design and build whole products, front end to back end,
          with AI where it earns its place.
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
