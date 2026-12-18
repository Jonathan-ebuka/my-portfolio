"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

const SLIDE_MS = 4500;

// One card: a little slideshow of the site (desktop, then phone) that plays
// on its own while it's on screen, with dots and a play/pause ring.
function Card({ p }) {
  const ref = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0); // restarts the ring's animation
  const [phoneFirst, setPhoneFirst] = useState(false); // on phones, show the phone screenshot first
  const slides = 2;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.6 });
    io.observe(ref.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    setPhoneFirst(window.matchMedia("(max-width: 1023px)").matches);
    return () => io.disconnect();
  }, []);

  const running = playing && visible;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setSlide((s) => (s + 1) % slides);
      setTick((t) => t + 1);
    }, SLIDE_MS);
    return () => clearTimeout(id);
  }, [running, slide, tick]);

  const wide = phoneFirst ? 1 : 0;
  const tall = 1 - wide;

  const go = (i) => {
    setSlide(i);
    setTick((t) => t + 1);
  };

  return (
    <li className="work-card" ref={ref}>
      <div className="work-card__frame">
        <div className="work-card__controls">
          <span className="dots">
            {Array.from({ length: slides }, (_, i) => (
              <button key={i} type="button" className={i === slide ? "is-on" : ""} onClick={() => go(i)} aria-label={`Screen ${i + 1} of ${slides}`} />
            ))}
          </span>
          <button
            type="button"
            className={`ring${running ? " is-running" : ""}`}
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" key={`${slide}-${tick}`} style={{ animationDuration: `${SLIDE_MS}ms` }} />
            </svg>
            {playing ? (
              <svg className="ring__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 7v10M15 7v10" />
              </svg>
            ) : (
              <svg className="ring__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 7l8 5-8 5z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>

        <a href={p.live} target="_blank" rel="noopener noreferrer" className="work-card__stage" aria-label={`Visit ${p.title}`}>
          <Image
            src={p.image}
            alt={`${p.title} website`}
            className={`work-card__img work-card__img--wide${slide === wide ? " is-on" : ""}`}
            sizes="(max-width: 1023px) 70vw, 400px"
          />
          <Image
            src={p.mobile}
            alt={`${p.title} website on a phone`}
            className={`work-card__img work-card__img--tall${slide === tall ? " is-on" : ""}`}
            sizes="(max-width: 1023px) 40vw, 160px"
          />
        </a>
      </div>

      <div className="work-card__caption">
        <p>
          <span className="badge" aria-hidden="true">
            {p.title[0]}
          </span>
          <span className="ink">{p.title}</span>
          <span className="slash">/</span>
          <span>{p.kind}</span>
        </p>
        <a href={p.repo} target="_blank" rel="noopener noreferrer" className="code-link">
          Code <ArrowIcon />
        </a>
      </div>
    </li>
  );
}

// A row of large cards that scrolls sideways.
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
          <Card key={p.title} p={p} />
        ))}
      </ul>
    </section>
  );
}
