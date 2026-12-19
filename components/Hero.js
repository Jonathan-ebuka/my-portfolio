import { name } from "@/components/data";
import ThemeSwitch from "@/components/ThemeSwitch";
import Stack3D from "@/components/Stack3D";
import SpinChair from "@/components/SpinChair";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <h1 className="hero__title">
        {/* not shown, but keeps your name in the headline for search and screen readers */}
        <span className="visually-hidden">{name}, </span>
        <span className="hero__line">
          Product <ThemeSwitch /> engineer
        </span>{" "}
        {/* "fast," sits at the end of this line on desktop, and starts the next
            line on phones; only one of the two is ever shown */}
        <span className="hero__line">
          making <Stack3D /> software<span className="hero__fast hero__fast--wide">fast,</span>
        </span>{" "}
        <span className="hero__line">
          <span>
            <span className="hero__fast hero__fast--narrow">fast,</span> considered
          </span>{" "}
          <span>
            <span className="hero__smart">
              and smart
              {/* the small line tucked under "and smart" */}
              <span className="hero__sub">experienced dev.</span>
            </span>
            <SpinChair />
          </span>
        </span>
      </h1>

    </section>
  );
}
