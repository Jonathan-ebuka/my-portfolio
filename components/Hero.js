import { name, experience, availability } from "@/components/data";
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
          building websites and apps that look as good as the <FaceChip /> businesses behind them.
        </span>
      </h1>

      <p className="hero__intro">
        For {experience.years} years I&apos;ve been designing and building websites and apps for restaurants,
        studios and shops: fast, careful about the details, and easy for the owners to love. {availability}.
      </p>
    </section>
  );
}
