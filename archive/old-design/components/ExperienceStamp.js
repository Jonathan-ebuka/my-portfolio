// ARCHIVED: part of the old portfolio design (Dec 2026). Not used by the site.
// Kept for reference only; see archive/old-design/README.md.

"use client";

import { useEffect, useRef } from "react";
import { experience } from "./data";

// "4 years of experience" stamp that is driven entirely by scrolling:
//  1. at the top it sits behind the menu button (desktop: top right, under the header)
//  2. as you scroll it drops, slowly at first, then faster, like falling
//  3. it lands on the tilted top edge of the first work card below it and rolls
//     downhill like a tyre, off the screen
// Its position is a pure function of the scroll position, so it only moves
// while you scroll, and scrolling back up plays it in reverse.

const LAND_AT = 0.55; // lands when it reaches 55% of the way down the screen
const ROLL_SPEED = 1.3; // px rolled along the card per px scrolled
const BASE_TILT = -12; // degrees, resting tilt

// position of an element in the document, ignoring CSS transforms
function docPos(el) {
  let x = 0;
  let y = 0;
  for (let n = el; n; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y };
}

// the top edge of a tilted card, in document coordinates
function cardTopEdge(card) {
  const { x, y } = docPos(card);
  const w = card.offsetWidth;
  const h = card.offsetHeight;
  const deg = parseFloat(getComputedStyle(card).getPropertyValue("--rot")) || 0;
  const th = (deg * Math.PI) / 180;
  const u = { x: Math.cos(th), y: Math.sin(th) }; // along the edge
  const n = { x: Math.sin(th), y: -Math.cos(th) }; // out of the top edge
  const c = { x: x + w / 2, y: y + h / 2 };
  const m = { x: c.x + (h / 2) * n.x, y: c.y + (h / 2) * n.y }; // middle of top edge
  const half = w / 2;
  return { m, u, n, half, left: m.x - half * u.x, right: m.x + half * u.x, top: Math.min(m.y - half * u.y, m.y + half * u.y) };
}

export default function ExperienceStamp() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const render = () => {
      frame = 0;
      const s = reduced.matches ? 0 : window.scrollY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const r = el.offsetWidth / 2;
      if (!r) return;

      // start: centred behind the menu button, or top right on desktop
      const burger = document.querySelector(".burger");
      const b = burger ? burger.getBoundingClientRect() : null;
      let x0;
      let y0;
      if (b && b.width > 0) {
        x0 = b.left + b.width / 2;
        y0 = b.top + b.height / 2;
      } else {
        const header = document.querySelector(".header").getBoundingClientRect();
        const gutter = document.querySelector(".header .logo").getBoundingClientRect().left;
        x0 = vw - gutter - r;
        y0 = header.bottom + r + 12;
      }

      // the card it lands on: the highest card under it (or the nearest one)
      const cards = [...document.querySelectorAll(".work__pile .card")].map(cardTopEdge);
      if (!cards.length) return;
      const under = cards.filter((c) => x0 >= c.left + r && x0 <= c.right - r);
      const target = (under.length ? under : cards).reduce((a, c) => (c.top < a.top ? c : a));
      const { m, u, n, half } = target;
      const dir = u.y > 0.0001 ? 1 : -1; // which way is downhill
      // land on the uphill part of the card so it rolls along most of it
      const span = target.right - target.left;
      const landX =
        dir > 0
          ? Math.max(target.left + r, Math.min(x0, target.left + span * 0.35))
          : Math.min(target.right - r, Math.max(x0, target.right - span * 0.35));

      const tLand = (landX - m.x - r * n.x) / u.x; // where along the edge it touches down
      const at = (t) => ({ x: m.x + t * u.x + r * n.x, y: m.y + t * u.y + r * n.y });
      const land = at(tLand);
      const landY = Math.max(vh * LAND_AT, y0 + r);
      const sLand = Math.max(1, land.y - landY); // scroll position at touchdown

      let x;
      let y;
      let angle;
      if (s <= sLand) {
        // falling: eases in, like gravity
        const e = Math.pow(s / sLand, 1.6);
        x = x0 + (land.x - x0) * e;
        y = y0 + (landY - y0) * e;
        angle = BASE_TILT + 40 * e;
      } else {
        // rolling downhill along the card's top edge, then off its end
        const d = (s - sLand) * ROLL_SPEED;
        let t = tLand + dir * d;
        let beyond = 0;
        if (dir * t > half) {
          beyond = dir * t - half;
          t = dir * half;
        }
        const p = at(t);
        x = p.x + dir * beyond;
        y = p.y + (beyond * beyond) / (3 * r) - s;
        angle = BASE_TILT + 40 + ((dir * d) / r) * (180 / Math.PI);
      }

      const off = x + r < 0 || x - r > vw || y - r > vh || y + r < 0;
      el.style.visibility = off ? "hidden" : "visible";
      el.style.transform = `translate3d(${x - r}px, ${y - r}px, 0) rotate(${angle}deg)`;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    render();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    document.fonts?.ready.then(schedule);
    // layout settles once images load
    window.addEventListener("load", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      window.removeEventListener("load", schedule);
    };
  }, []);

  const label = `${experience.years} years of experience ✦ ${experience.years} years of experience ✦ `;
  return (
    <span ref={ref} className="stamp" role="img" aria-label={`${experience.years} years of experience`}>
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
