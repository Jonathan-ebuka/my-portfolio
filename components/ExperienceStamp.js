import { experience } from "./data";

// Round stamp on the hero portrait: the text runs around the edge and
// slowly spins; the number stays still in the middle.
export default function ExperienceStamp() {
  const label = `${experience.years} years of experience ✦ ${experience.years} years of experience ✦ `;
  return (
    <span className="stamp" role="img" aria-label={`${experience.years} years of experience`}>
      <svg className="stamp__ring" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path id="stamp-circle" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
        </defs>
        <circle cx="60" cy="60" r="58" className="stamp__disc" />
        <text className="stamp__text">
          <textPath href="#stamp-circle" textLength="276" lengthAdjust="spacingAndGlyphs">
            {label}
          </textPath>
        </text>
      </svg>
      <span className="stamp__num" aria-hidden="true">
        {experience.years}
        <small>yrs</small>
      </span>
    </span>
  );
}
