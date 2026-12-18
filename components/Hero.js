import { name, experience, availability, projects } from "@/components/data";
import HeroClock from "@/components/HeroClock";
import FaceChip from "@/components/FaceChip";

// Sites built for businesses, shown as a quiet row of names.
const builtFor = projects.filter((p) => p.kind !== "Banking app").map((p) => p.title);

export default function Hero() {
  return (
    <section className="hero" id="top">
      <h1>
        <span className="hero__eyebrow">I&apos;m {name}</span>
        <span className="hero__title">
          <span className="ink">Front-end developer,</span> <HeroClock />
          <br />
          building websites that look as good as the <FaceChip /> businesses behind them.
        </span>
      </h1>

      <p className="hero__intro">
        For {experience.years} years I&apos;ve been designing and building sites for restaurants, studios and shops:
        fast, careful about the details, and easy for the owners to love. {availability}.
      </p>

      <div className="hero__built">
        <p className="label">Recently built</p>
        <ul>
          {builtFor.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
