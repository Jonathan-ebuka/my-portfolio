"use client";

import { useEffect, useState } from "react";

// The page's light / dark theme, shared by every switch on the page: flip it
// anywhere and they all follow. A saved choice wins; until someone picks, the
// page follows their device (see the script in app/layout.js).
export default function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.dataset.theme === "dark");
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);

  const toggle = () => {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return [dark, toggle];
}
