"use client";

import { useEffect, useRef, useState } from "react";

// Jonathan, leaning back in his office chair. Tap him and he spins round once,
// settles back facing you and says a one-liner in a speech bubble; tap again
// (or wait a few seconds) and the bubble goes away.
//
// The still pose is public/img/chair.webp; the spin is an 8-frame strip,
// public/img/spin-chair.webp, lined up on the chair so it turns on the spot.

const FRAMES = 8;
const STILL = -1;
// one turn: frames 2 to 8 and back to 1, slow at the start and end, quick in the middle
const TURN = [1, 2, 3, 4, 5, 6, 7, 0];
const PACE = [150, 115, 95, 90, 90, 100, 125, 170];
const HOLD = 3600; // how long a quote stays up

const quotes = [
  "Ship fast, iterate faster.",
  "It works on my machine.",
  "Pixels matter. So does latency.",
  "Delete code. Feel free.",
  "Users don't read manuals.",
  "Edge cases always win.",
  "Make it feel effortless.",
  "Coffee in, features out.",
  "Just one quick refactor.",
  "Simplicity is the hardest feature.",
];

export default function SpinChair() {
  // what's on show (the still, or a spin frame) and what it's fading in over
  const [{ frame, prev }, setPair] = useState({ frame: STILL, prev: STILL });
  const show = (f) => setPair((p) => (f === p.frame ? p : { frame: f, prev: p.frame }));
  const [spinning, setSpinning] = useState(false);
  const [quote, setQuote] = useState(null);
  const [bubble, setBubble] = useState(false);
  const last = useRef(-1);
  const timers = useRef([]);
  const hide = useRef(null);

  useEffect(() => () => (timers.current.forEach(clearTimeout), clearTimeout(hide.current)), []);

  const close = () => {
    clearTimeout(hide.current);
    setBubble(false);
  };

  const say = () => {
    let i = last.current;
    while (i === last.current) i = Math.floor(Math.random() * quotes.length);
    last.current = i;
    setQuote(quotes[i]);
    setBubble(true);
    clearTimeout(hide.current);
    hide.current = setTimeout(close, HOLD);
  };

  const click = () => {
    if (spinning) return;
    if (bubble) return close();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return say();
    setSpinning(true);
    let t = 0;
    timers.current = TURN.map((f, i) => {
      const id = setTimeout(() => show(f), t);
      t += PACE[i];
      return id;
    });
    timers.current.push(
      setTimeout(() => {
        show(STILL);
        setSpinning(false);
        say();
      }, t),
    );
  };

  const layer = (f) => (f === frame ? " is-on" : f === prev ? " is-prev" : "");

  return (
    <span className="spinchair">
      <button
        type="button"
        className={`spinchair__btn${spinning ? " is-spinning" : ""}`}
        onClick={click}
        aria-label={
          bubble ? `Jonathan says: ${quote} Tap to close` : "Jonathan in his chair. Tap him to spin him round"
        }
      >
        <img className={`spinchair__frame spinchair__still${layer(STILL)}`} src="/img/chair.webp" alt="" />
        {/* the spin frames, stacked: each new one fades in over the last */}
        {Array.from({ length: FRAMES }, (_, i) => (
          <span key={i} className={`spinchair__frame spinchair__sprite${layer(i)}`} style={{ "--f": i }} />
        ))}
      </button>
      <span className={`spinchair__bubble${bubble ? " is-shown" : ""}`} aria-live="polite">
        {quote}
      </span>
    </span>
  );
}
