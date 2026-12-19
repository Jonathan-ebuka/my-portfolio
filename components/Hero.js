import Image from "next/image";
import { name, photo } from "@/components/data";
import ThemeSwitch from "@/components/ThemeSwitch";
import Stack3D from "@/components/Stack3D";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <h1 className="hero__title">
        {/* not shown, but keeps your name in the headline for search and screen readers */}
        <span className="visually-hidden">{name}, </span>
        <span className="hero__line">
          Product <ThemeSwitch /> engineer
        </span>{" "}
        <span className="hero__line">
          making <Stack3D /> software
        </span>{" "}
        <span className="hero__line">
          <span>fast, considered</span>{" "}
          <span>
            and smart
            <span className="hero__photo">
              <Image src={photo} alt="" sizes="120px" priority />
            </span>
          </span>
        </span>
      </h1>

      <p className="hero__intro">Experienced developer.</p>
    </section>
  );
}
