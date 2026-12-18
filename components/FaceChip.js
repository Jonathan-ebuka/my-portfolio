"use client";

import { useEffect, useRef, useState } from "react";

const lines = ["Hi there!", "Welcome in.", "Keep scrolling, it gets better.", "Psst, I'm available."];
const colours = ["#16a34a", "#db2777", "#2563eb", "#ea580c"];

// A little face in the headline that pipes up every few seconds, typing its
// line out like a chat bubble. Tap it to make it talk now.
export default function FaceChip() {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [n, setN] = useState(0);
  const timers = useRef([]);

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
  };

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
      <span className={`bubble${shown ? " is-shown" : ""}`} style={{ background: colours[n % colours.length] }} aria-live="polite">
        {text}
      </span>
    </span>
  );
}
