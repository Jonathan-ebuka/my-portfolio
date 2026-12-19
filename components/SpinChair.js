"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Jonathan, leaning back in his office chair. Poke him and he spins round once,
// settles back facing you and says something. Keep poking while he's talking
// and he flinches and gets steadily less pleased about it. The bubble goes
// away after a few seconds of peace.
//
// The still pose is public/img/chair.webp; the spin is an 8-frame strip,
// public/img/spin-chair.webp, lined up on the chair so it turns on the spot.

const FRAMES = 8;
const STILL = -1;
// one turn: frames 2 to 8 and back to 1, slow at the start and end, quick in the middle
const TURN = [1, 2, 3, 4, 5, 6, 7, 0];
const PACE = [150, 115, 95, 90, 90, 100, 125, 170];
const HOLD = 3600; // how long a quote stays up

// He's friendly at first, then less and less keen on being poked. Lines play
// in order; once he's run out he cycles through the grumpy ones at random.
const lines = [
  "Hello!",
  "Yo.",
  "Okay, that tickles.",
  "Stop poking me.",
  "Seriously?",
  "I'm working here.",
  "Hands off the dev.",
  "You again?",
  "Rude.",
  "I'm telling HR.",
  "Personal space, please.",
  "Fine. Ignoring you.",
];
const grumpy = lines.slice(3);

export default function SpinChair() {
  // what's on show (the still, or a spin frame) and what it's fading in over
  const [{ frame, prev }, setPair] = useState({ frame: STILL, prev: STILL });
  const show = (f) => setPair((p) => (f === p.frame ? p : { frame: f, prev: p.frame }));
  const [spinning, setSpinning] = useState(false);
  const [quote, setQuote] = useState(null);
  const [bubble, setBubble] = useState(false);
  const last = useRef(null); // the last thing he said
  const pokes = useRef(0); // how many times he's been poked
  const body = useRef(null);
  // restart the shake without re-mounting (that would replay the fade and flash him)
  const flinch = () => {
    const el = body.current;
    if (!el) return;
    el.classList.remove("is-flinching");
    void el.offsetWidth;
    el.classList.add("is-flinching");
  };
  const timers = useRef([]);
  const hide = useRef(null);

  // keep the bubble on screen, 12px from either edge
  const bubbleRef = useRef(null);
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!el || !quote) return;
    el.style.setProperty("--shift", "0px");
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    setShift(r.left < 12 ? 12 - r.left : r.right > vw - 12 ? vw - 12 - r.right : 0);
  }, [quote]);

  useEffect(() => () => (timers.current.forEach(clearTimeout), clearTimeout(hide.current)), []);

  const close = () => {
    clearTimeout(hide.current);
    setBubble(false);
  };

  const say = () => {
    const n = (pokes.current += 1);
    let line;
    if (n <= lines.length) line = lines[n - 1];
    else {
      do line = grumpy[Math.floor(Math.random() * grumpy.length)];
      while (line === last.current);
    }
    last.current = line;
    setQuote(line);
    setBubble(true);
    clearTimeout(hide.current);
    hide.current = setTimeout(close, HOLD);
  };

  const click = () => {
    if (spinning) return;
    // poked while he's still talking: he flinches and answers back
    if (bubble) {
      flinch();
      return say();
    }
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
        <span
          ref={body}
          className="spinchair__body"
          onAnimationEnd={(e) => e.currentTarget === e.target && e.target.classList.remove("is-flinching")}
        >
          <img className={`spinchair__frame spinchair__still${layer(STILL)}`} src="/img/chair.webp" alt="" />
          {/* the spin frames, stacked: each new one fades in over the last */}
          {Array.from({ length: FRAMES }, (_, i) => (
            <span key={i} className={`spinchair__frame spinchair__sprite${layer(i)}`} style={{ "--f": i }} />
          ))}
        </span>
      </button>
      <span
        ref={bubbleRef}
        className={`spinchair__bubble${bubble ? " is-shown" : ""}`}
        style={{ "--shift": `${shift}px` }}
        aria-live="polite"
      >
        {quote}
      </span>
    </span>
  );
}
