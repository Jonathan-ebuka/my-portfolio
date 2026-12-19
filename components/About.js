import Image from "next/image";
import { photo } from "@/components/data";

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

    </section>
  );
}
