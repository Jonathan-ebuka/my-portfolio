"use client";

import { useState } from "react";
import useLocalTime from "@/components/useLocalTime";

// A tiny desk clock sitting in the headline. Tap it and it grows into a big
// one showing the time where you are.
export default function HeroClock() {
  const [big, setBig] = useState(false);
  const t = useLocalTime();

  return (
    <button
      type="button"
      className={`clock${big ? " is-big" : ""}`}
      onClick={() => setBig((b) => !b)}
      aria-label={t ? `It's ${t.short} here. ${big ? "Shrink" : "Enlarge"} the clock` : "Clock"}
      aria-pressed={big}
    >
      <span className="clock__body">
        <span className="clock__screen">
          <span className="clock__time">{t ? t.hhmm.replace(":", t.seconds % 2 ? " " : ":") : "--:--"}</span>
        </span>
        <span className="clock__knob" />
      </span>
    </button>
  );
}
