"use client";

import { useEffect, useRef, useState } from "react";

// Jonathan, spinning in his office chair. Tap him and he slows to a stop facing
// you and says a one-liner; tap again (or wait a few seconds) and he spins on.
//
// The sprite is one strip of 8 frames (public/img/spin-chair.webp), cut from the
// sheet with the labels, arrows and background removed.

const FRAMES = 8;
const STEP = 200; // ms per frame while spinning, a relaxed 5 fps (each frame fades into the next)
const FACING = [0, 6, 7]; // frames 1, 7 and 8 look at you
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
  // the frame on show and the one it is fading in over
  const [{ frame, prev }, setPair] = useState({ frame: 0, prev: 0 });
  const setFrame = (next) =>
    setPair((p) => {
      const f = typeof next === "function" ? next(p.frame) : next;
      return f === p.frame ? p : { frame: f, prev: p.frame };
    });
  const [mode, setMode] = useState("spin"); // spin | slowing | still
  const [quote, setQuote] = useState(null);
  const [bubble, setBubble] = useState(false);
  const last = useRef(-1);
  const timer = useRef(null); // the steady spin
  const brake = useRef(null); // the slow-down steps
  const hide = useRef(null);
  const calm = useRef(false);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm.current) setMode("still");
  }, []);

  // the spin itself
  useEffect(() => {
    if (mode !== "spin") return;
    const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES), STEP);
    timer.current = id;
    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => () => (clearTimeout(brake.current), clearTimeout(hide.current)), []);

  const say = () => {
    let i = last.current;
    while (i === last.current) i = Math.floor(Math.random() * quotes.length);
    last.current = i;
    setQuote(quotes[i]);
    setBubble(true);
    clearTimeout(hide.current);
    hide.current = setTimeout(resume, HOLD);
  };

  const resume = () => {
    clearTimeout(hide.current);
    setBubble(false);
    if (!calm.current) setMode("spin");
  };

  // ease to a stop on the next frame that faces you, each step a little slower
  const slowDown = (from) => {
    setMode("slowing");
    let f = from;
    let wait = STEP;
    let steps = 0;
    const tick = () => {
      f = (f + 1) % FRAMES;
      setFrame(f);
      steps += 1;
      if (FACING.includes(f) && steps >= 2) {
        setMode("still");
        say();
        return;
      }
      wait = Math.min(wait * 1.3, 360);
      brake.current = setTimeout(tick, wait);
    };
    clearInterval(timer.current);
    brake.current = setTimeout(tick, wait);
  };

  const click = () => {
    if (mode === "slowing") return;
    if (mode === "still") {
      if (bubble) return resume();
      setFrame(FACING.includes(frame) ? frame : 0);
      return say();
    }
    slowDown(frame);
  };

  return (
    <span className="spinchair">
      <button
        type="button"
        className="spinchair__btn"
        onClick={click}
        aria-label={
          bubble
            ? `Jonathan says: ${quote} Tap to let him spin again`
            : "Jonathan spinning in his chair. Tap him for a one-liner"
        }
      >
        {/* every frame is its own layer: the new one fades in over the last, so the spin blends */}
        {Array.from({ length: FRAMES }, (_, i) => (
          <span
            key={i}
            className={`spinchair__sprite${i === frame ? " is-on" : i === prev ? " is-prev" : ""}`}
            style={{ "--f": i }}
            aria-hidden="true"
          />
        ))}
      </button>
      <span className={`spinchair__bubble${bubble ? " is-shown" : ""}`} aria-live="polite">
        {quote}
      </span>
    </span>
  );
}
