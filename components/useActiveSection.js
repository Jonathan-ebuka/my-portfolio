"use client";

import { useEffect, useState } from "react";
import { nav } from "@/components/data";

// Which nav section is in the middle of the screen right now.
export default function useActiveSection() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = nav.map((n) => document.getElementById(n.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return active;
}
