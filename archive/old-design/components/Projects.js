// ARCHIVED: the "Every project." list, removed from the site (Dec 2026).
// Kept for reference only; its styles are in archive/old-design/projects-list.css.

import Image from "next/image";
import { projects } from "@/components/data";
import { ArrowIcon, PlusIcon } from "@/components/Icons";

const sentence = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Every project as a hairline row that opens to a line about it, its
// screenshots and links.
export default function Projects() {
  return (
    <section className="block" aria-labelledby="projects-title">
      <h2 id="projects-title">Every project.</h2>
      <p className="sub">What each one is, and where to see it.</p>

      <ul className="rows">
        {projects.map((p) => (
          <li key={p.title}>
            <details>
              <summary>
                <span className="rows__title">
                  <span className="badge" aria-hidden="true">
                    {p.title[0]}
                  </span>
                  <span>
                    <span className="ink">{p.title}</span>
                    <span className="muted"> · {p.kind}</span>
                  </span>
                </span>
                <span className="rows__icon">
                  <PlusIcon />
                </span>
              </summary>
              <div className="rows__body">
                <p>{sentence(p.note)}</p>
                <div className="rows__shots">
                  <Image src={p.image} alt={`${p.title} website`} sizes="(max-width: 1023px) 60vw, 300px" />
                  <Image src={p.mobile} alt={`${p.title} on a phone`} sizes="(max-width: 1023px) 25vw, 120px" />
                </div>
                <p className="rows__links">
                  <a href={p.live} target="_blank" rel="noopener noreferrer">
                    Visit the site <ArrowIcon />
                  </a>
                  <a href={p.repo} target="_blank" rel="noopener noreferrer">
                    See the code <ArrowIcon />
                  </a>
                </p>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
