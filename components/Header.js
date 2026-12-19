"use client";

import { useEffect, useState } from "react";
import { wordmark, nav, email, socials, availability } from "@/components/data";
import { socialIcons, ClockIcon, ArrowIcon } from "@/components/Icons";
import useActiveSection from "@/components/useActiveSection";
import LocalTime from "@/components/LocalTime";
import ThemeToggle from "@/components/ThemeToggle";
import ThemeSwitch from "@/components/ThemeSwitch";
import Island from "@/components/Island";

// Your name on the left, the island in the middle, the theme switch on the right,
// and on smaller screens a menu button that opens the section links.
export default function Header({ playlist }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    // the page frosts over behind the menu, the same as behind the music player
    document.documentElement.classList.toggle("menu-open", open);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onTap = (e) => open && !e.target.closest(".header") && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onTap);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onTap);
    };
  }, [open]);

  return (
    <header className={`header${open ? " is-open" : ""}`}>
      <a href="#top" className="wordmark" onClick={() => setOpen(false)}>
        {wordmark}
      </a>

      <div className="header__middle">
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

      <div className="menu" id="menu" data-open={open || undefined} aria-hidden={!open} inert={!open}>
        <ul className="menu__nav">
          {nav.map((n, i) => (
            <li key={n.id} style={{ "--i": i }}>
              <a href={`#${n.id}`} className={active === n.id ? "is-active" : ""} onClick={() => setOpen(false)}>
                {n.label}
                <ArrowIcon />
              </a>
            </li>
          ))}
        </ul>

        <div className="menu__foot">
          <div className="menu__row">
          <a href={`mailto:${email}?subject=New%20project`} className="menu__cta" onClick={() => setOpen(false)}>
            Start a project <ArrowIcon />
          </a>
          <ul className="menu__icons">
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
          </div>
          <div className="menu__bottom">
            <div>
              <p className="menu__tagline">{availability}.</p>
              <p className="time">
                <ClockIcon />
                <LocalTime />
              </p>
            </div>
            <span className="menu__switch">
              <ThemeSwitch />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
