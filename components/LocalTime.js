"use client";

import { useEffect, useState } from "react";
import { location } from "@/components/data";

// "7:15pm in Lagos", updated every minute. Empty until the page loads, so the
// server and the browser never disagree about the time.
export default function LocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: location.timeZone })
        .format(new Date())
        .replace(/\s/g, "")
        .toLowerCase();
    setTime(format());
    const id = setInterval(() => setTime(format()), 30_000);
    return () => clearInterval(id);
  }, []);

  return <span suppressHydrationWarning>{time ? `${time} in ${location.city}` : `in ${location.city}`}</span>;
}
