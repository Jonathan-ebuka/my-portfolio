"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

// Each card gets its own bright accent for its tag and bottom panel.
const accents = ["#fff35c", "#b9a7ff", "#9fe6ff", "#ffb8dc", "#c9f56b", "#ffc78f", "#a6f0c6", "#ffd1a6"];

// A centred carousel of tall cards. The card in the middle is sharp; the ones
// either side shrink and blur, easing into focus as they slide to the centre.
export default function Work() {
  const track = useRef(null);
  const [active, setActive] = useState(1);

  const cards = () => [...(track.current?.querySelectorAll(".work-card") ?? [])];

  const centreOn = useCallback((i, behavior = "smooth") => {
    const el = track.current;
    const card = cards()[i];
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior });
  }, []);

  // How far each card is from the centre, 0 (in focus) to 1 (a full card away).
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    cards().forEach((c, i) => {
      const dx = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      const d = Math.min(1, dx / (c.offsetWidth + 20));
      c.style.setProperty("--d", d.toFixed(3));
      if (dx < bestD) {
        bestD = dx;
        best = i;
      }
    });
    setActive(best);
  }, []);

  // Start on the second card, so there's a blurred neighbour on both sides.
  useLayoutEffect(() => {
    centreOn(1, "instant");
    measure();
  }, [centreOn, measure]);

  useEffect(() => {
    const el = track.current;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const onResize = () => {
      centreOn(active, "instant");
      measure();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [active, centreOn, measure]);

  const step = (dir) => centreOn(Math.min(projects.length - 1, Math.max(0, active + dir)));

  return (
    <section className="work" id="work" aria-label="Selected work">
      <div className="row-head">
        <p className="label">Selected work</p>
        <div className="arrows">
          <button type="button" onClick={() => step(-1)} disabled={active === 0} aria-label="Previous project">
            ←
          </button>
          <button type="button" onClick={() => step(1)} disabled={active === projects.length - 1} aria-label="Next project">
            →
          </button>
        </div>
      </div>

      <ul className="work__track" ref={track}>
        {projects.map((p, i) => (
          <li
            key={p.title}
            className={`work-card${i === active ? " is-active" : ""}`}
            style={{ "--accent": accents[i % accents.length] }}
            onClickCapture={(e) => {
              // a card off to the side slides to the centre first
              if (i !== active) {
                e.preventDefault();
                e.stopPropagation();
                centreOn(i);
              }
            }}
          >
            <Image src={p.mobile} alt={`${p.title} on a phone`} className="work-card__img" sizes="(max-width: 1023px) 75vw, 320px" />

            <span className="work-card__tag">
              <i aria-hidden="true" />
              {p.kind}
            </span>

            <div className="work-card__panel">
              <h3>
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="work-card__link" tabIndex={i === active ? 0 : -1}>
                  {p.title}
                </a>
              </h3>
              <p className="work-card__meta">
                <span>
                  Visit site <ArrowIcon />
                </span>
                <a href={p.repo} target="_blank" rel="noopener noreferrer" tabIndex={i === active ? 0 : -1}>
                  Code <ArrowIcon />
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
