"use client";

import { useEffect, useRef, useState } from "react";
import { availability, email } from "@/components/data";
import useLocalTime from "@/components/useLocalTime";

// A small black pill in the header, like a phone's dynamic island. Tap it to
// open a card with the time, whether you're taking work, and a way to reach you.
export default function Island() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const t = useLocalTime();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={`island${open ? " is-open" : ""}`} ref={ref}>
      <button type="button" className="island__pill" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Availability">
        <span className="island__dot" aria-hidden="true" />
        <span className="island__bars" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${(i * 0.13) % 0.9}s` }} />
          ))}
        </span>
      </button>

      <div className="island__card" hidden={!open}>
        <p className="island__greet">
          {t?.greeting ?? "Hello"}
          <span>{t?.short}</span>
        </p>
        <p className="island__status">
          <span className="island__dot" aria-hidden="true" />
          {availability}
        </p>
        <a href={`mailto:${email}`} className="island__cta">
          Start a project
        </a>
      </div>
    </div>
  );
}
