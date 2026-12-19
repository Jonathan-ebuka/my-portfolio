"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const lines = ["Hi there!", "Welcome in.", "Keep scrolling, it gets better.", "Psst, I'm available."];
const colours = ["#16a34a", "#db2777", "#2563eb", "#ea580c"];

// A little face in the headline that pipes up every few seconds, typing its
// line out like a chat bubble. Tap it to make it talk now.
export default function FaceChip() {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [n, setN] = useState(0);
  const [shift, setShift] = useState(0); // nudges the bubble left so it never runs off screen
  const timers = useRef([]);
  const bubble = useRef(null);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const say = (i) => {
    clear();
    const line = lines[i % lines.length];
    setN(i);
    setShown(true);
    setText("");
    [...line].forEach((_, k) => timers.current.push(setTimeout(() => setText(line.slice(0, k + 1)), 45 * k)));
    timers.current.push(setTimeout(() => setShown(false), 45 * line.length + 2200));
    // once it has faded, empty it so an invisible bubble can't widen the page
    timers.current.push(setTimeout(() => setText(""), 45 * line.length + 2600));
  };

  // keep the whole bubble inside the screen, 12px from the edge
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!el) return;
    // where its right edge ends up once settled (ignoring the slide-in animation):
    // the face's left edge + the bubble's offset, minus the 10% it's pulled back
    const left = el.parentElement.getBoundingClientRect().left + el.offsetLeft - 0.1 * el.offsetWidth;
    const over = left + el.offsetWidth - (document.documentElement.clientWidth - 12);
    setShift(over > 0 ? -Math.ceil(over) : 0);
  }, [text]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const first = setTimeout(() => say(i++), 2500);
    const loop = setInterval(() => say(i++), 7000);
    return () => {
      clearTimeout(first);
      clearInterval(loop);
      clear();
    };
  }, []);

  return (
    <span className="face-wrap">
      <button type="button" className="face" onClick={() => say(n + 1)} aria-label="Say hello">
        <i />
        <i />
      </button>
      <span
        ref={bubble}
        className={`bubble${shown ? " is-shown" : ""}`}
        style={{ background: colours[n % colours.length], "--shift": `${shift}px` }}
        aria-live="polite"
      >
        {text}
      </span>
    </span>
  );
}
