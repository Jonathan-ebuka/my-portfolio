"use client";

import { location } from "@/components/data";
import useLocalTime from "@/components/useLocalTime";

// "7:15pm in Lagos".
export default function LocalTime() {
  const t = useLocalTime();
  return <span>{t ? `${t.short} in ${location.city}` : `in ${location.city}`}</span>;
}
