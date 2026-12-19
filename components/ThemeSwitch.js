"use client";

import useTheme from "@/components/useTheme";

// The switch sitting in the headline: a little hardware toggle that flips the
// page between light and dark. The knob carries a sun or a moon.
export default function ThemeSwitch() {
  const [dark, toggle] = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      className={`switch${dark ? " is-dark" : ""}`}
      onClick={toggle}
    >
      <span className="switch__lens" />
      <span className="switch__knob">
        <svg className="switch__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3.6" />
          <path d="M12 3.5v1.6M12 18.9v1.6M5.99 5.99l1.13 1.13M16.88 16.88l1.13 1.13M3.5 12h1.6M18.9 12h1.6M5.99 18.01l1.13-1.13M16.88 7.12l1.13-1.13" />
        </svg>
        <svg className="switch__moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 14.2A7 7 0 0 1 9.8 5a7 7 0 1 0 9.2 9.2Z" />
        </svg>
      </span>
    </button>
  );
}
