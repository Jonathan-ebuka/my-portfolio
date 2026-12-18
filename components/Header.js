"use client";

import { useEffect, useState } from "react";
import { wordmark, nav, email, socials, availability } from "@/components/data";
import { socialIcons, ClockIcon } from "@/components/Icons";
import useActiveSection from "@/components/useActiveSection";
import LocalTime from "@/components/LocalTime";
import ThemeToggle from "@/components/ThemeToggle";
import Island from "@/components/Island";

// Your name on the left, the island and theme switch in the middle-ish,
// and on smaller screens a menu button that opens the section links.
export default function Header({ playlist }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`header${open ? " is-open" : ""}`}>
      <a href="#top" className="wordmark" onClick={() => setOpen(false)}>
        {wordmark}
      </a>

      <div className="header__middle">
        <ThemeToggle className="round-btn--dark" />
        <Island playlist={playlist} />
      </div>

      <div className="header__right">
        <ThemeToggle />
      </div>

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
              <a href={`#${n.id}`} className={active === n.id ? "is-active" : ""} onClick={() => setOpen(false)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="menu__foot">
          <a href={`mailto:${email}`} className="note">
            <span className="note__label">text me</span>
            <span className="note__email">{email}</span>
          </a>
          <ul className="socials">
            {socials.map((s) => {
              const Icon = socialIcons[s.label];
              return (
                <li key={s.label}>
                  <a href={s.href} aria-label={s.label} {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <Icon />
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="menu__bottom">
            <div>
              <p className="menu__tagline">{availability}.</p>
              <p className="time">
                <ClockIcon />
                <LocalTime />
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
