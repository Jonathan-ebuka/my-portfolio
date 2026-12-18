"use client";

import { useEffect, useState } from "react";
import { studio, nav, email, socials } from "@/components/data";

// The studio name on the left. On smaller screens, where there's no sidebar,
// a menu button opens the section links.
export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`header${open ? " is-open" : ""}`}>
      <a href="#top" className="wordmark" onClick={() => setOpen(false)}>
        {studio}
      </a>

      <button
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>

      <div className="menu" id="menu" hidden={!open}>
        <ul className="menu__nav">
          {nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={() => setOpen(false)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <a href={`mailto:${email}`}>{email}</a>
          <ul>
            {socials
              .filter((s) => s.external)
              .map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
