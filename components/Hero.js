import { name } from "@/components/data";
import HeroClock from "@/components/HeroClock";
import FaceChip from "@/components/FaceChip";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <h1>
        {/* not shown, but keeps your name in the headline for search and screen readers */}
        <span className="visually-hidden">{name}, </span>
        <span className="hero__title">
          <span className="ink">Product engineer,</span> <HeroClock />
          <br />
          making software that&apos;s fast, considered and <FaceChip /> quietly smart.
        </span>
      </h1>

      <p className="hero__intro">I design, build and ship, end to end. Selectively available.</p>
    </section>
  );
}
