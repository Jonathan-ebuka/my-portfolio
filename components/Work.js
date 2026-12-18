"use client";

import { useRef } from "react";
import Image from "next/image";
import { projects } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

// A row of large cards that scrolls sideways. Desktop cards show the desktop
// screenshot; on phones they show the phone screenshot.
export default function Work() {
  const track = useRef(null);

  const scrollBy = (dir) => {
    const el = track.current;
    const card = el?.querySelector(".work-card");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 18), behavior: "smooth" });
  };

  return (
    <section className="work" id="work" aria-label="Selected work">
      <div className="row-head">
        <p className="label">Selected work</p>
        <div className="arrows">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous projects">
            ←
          </button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Next projects">
            →
          </button>
        </div>
      </div>

      <ul className="work__track" ref={track}>
        {projects.map((p) => (
          <li key={p.title} className="work-card">
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="work-card__frame">
              <Image
                src={p.image}
                alt={`${p.title} website`}
                className="work-card__img work-card__img--desktop"
                sizes="(max-width: 1023px) 1px, 400px"
              />
              <Image
                src={p.mobile}
                alt={`${p.title} website on a phone`}
                className="work-card__img work-card__img--mobile"
                sizes="(max-width: 1023px) 50vw, 1px"
              />
            </a>
            <div className="work-card__caption">
              <p>
                <span className="ink">{p.title}</span>
                <span className="slash">/</span>
                <span>{p.kind}</span>
              </p>
              <a href={p.repo} target="_blank" rel="noopener noreferrer" className="code-link">
                Code <ArrowIcon />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
