"use client";

import { useEffect, useState } from "react";
import { nav, email, socials } from "@/components/data";
import { socialIcons, ClockIcon } from "@/components/Icons";
import LocalTime from "@/components/LocalTime";

// Desktop only: section links at the top, a handwritten email, socials and
// the local time at the bottom. The link for the section in view is darker.
export default function Sidebar() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = nav.map((n) => document.getElementById(n.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <aside className="sidebar" aria-label="Sections">
      <nav>
        <ul className="sidebar__nav">
          {nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} className={active === n.id ? "is-active" : ""}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar__foot">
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
        <p className="time">
          <ClockIcon />
          <LocalTime />
        </p>
      </div>
    </aside>
  );
}
