// ARCHIVED: part of the old portfolio design (Dec 2026). Not used by the site.
// Kept for reference only; see archive/old-design/README.md.

import { experience, stack } from "./data";

const items = ["Front-end developer", `${experience.years} years of experience`, ...stack.frontEnd.filter((s) => !s.startsWith("Git")), ...stack.backend, ...stack.ai, "Open to full-time roles", "Available for freelance"];

export default function Marquee() {
  // The list is rendered twice so the loop is seamless.
  const row = (hidden) => (
    <div className="marquee__row" aria-hidden={hidden}>
      {items.map((t) => (
        <span key={t}>
          {t}
          <i className="marquee__star">✦</i>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
