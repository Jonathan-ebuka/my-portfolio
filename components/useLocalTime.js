"use client";

import { useEffect, useState } from "react";
import { location } from "@/components/data";

const parts = (d) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: location.timeZone,
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value])
  );

// The time where you are, ticking each second. Null until the page has
// loaded, so the server and the browser never disagree.
export default function useLocalTime() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;
  const { hour, minute } = parts(now);
  const h = Number(hour);
  return {
    hhmm: `${hour}:${minute}`,
    short: `${h % 12 || 12}:${minute}${h < 12 ? "am" : "pm"}`,
    greeting: h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "Good night",
    seconds: now.getSeconds(),
  };
}
