"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/components/data";

const SLIDE_MS = 4500;
const SLIDES = 2; // the phone view, then the desktop view

// One tall card. It opens the live site, and while it's the one in focus it
// flips between the phone and desktop views, with dots and a play/pause ring.
function Card({ p, i, active, onPick }) {
  const isActive = i === active;
  const ref = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0); // restarts the ring's animation

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    io.observe(ref.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    return () => io.disconnect();
  }, []);

  // a card that slides out of focus goes back to its phone view
  useEffect(() => {
    if (!isActive) setSlide(0);
  }, [isActive]);

  const running = isActive && playing && visible;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setSlide((s) => (s + 1) % SLIDES);
      setTick((t) => t + 1);
    }, SLIDE_MS);
    return () => clearTimeout(id);
  }, [running, slide, tick]);

  const go = (n) => {
    setSlide(n);
    setTick((t) => t + 1);
  };

  return (
    <li
      ref={ref}
      className={`work-card${isActive ? " is-active" : ""}`}
      onClickCapture={(e) => {
        // a card off to the side slides to the centre first
        if (!isActive) {
          e.preventDefault();
          e.stopPropagation();
          onPick(i);
        }
      }}
    >
      <div className="work-card__frame">
        <a
          href={p.live}
          target="_blank"
          rel="noopener noreferrer"
          className="work-card__link"
          aria-label={`Visit ${p.title}`}
          tabIndex={isActive ? 0 : -1}
        >
          <Image
            src={p.mobile}
            alt=""
            className={`work-card__img work-card__img--tall${slide === 0 ? " is-on" : ""}`}
            sizes="(max-width: 1023px) 80vw, 360px"
          />
          <Image
            src={p.image}
            alt=""
            className={`work-card__img work-card__img--wide${slide === 1 ? " is-on" : ""}`}
            sizes="(max-width: 1023px) 80vw, 360px"
          />
        </a>

        <div className="work-card__controls">
          <span className="dots">
            {Array.from({ length: SLIDES }, (_, n) => (
              <button
                key={n}
                type="button"
                className={n === slide ? "is-on" : ""}
                onClick={() => go(n)}
                tabIndex={isActive ? 0 : -1}
                aria-label={n === 0 ? "Phone view" : "Desktop view"}
              />
            ))}
          </span>
          <button
            type="button"
            className={`ring${running ? " is-running" : ""}`}
            onClick={() => setPlaying((v) => !v)}
            tabIndex={isActive ? 0 : -1}
            aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" key={`${slide}-${tick}`} style={{ animationDuration: `${SLIDE_MS}ms` }} />
            </svg>
            <svg className="ring__icon" viewBox="0 0 24 24" aria-hidden="true">
              {playing ? <path d="M9 7v10M15 7v10" /> : <path d="M9 7l8 5-8 5z" fill="currentColor" />}
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}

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
      c.style.setProperty("--d", Math.min(1, dx / (c.offsetWidth + 20)).toFixed(3));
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
          <Card key={p.title} p={p} i={i} active={active} onPick={centreOn} />
        ))}
      </ul>
    </section>
  );
}
