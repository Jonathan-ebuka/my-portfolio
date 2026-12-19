import { Geist, Caveat, Inter_Tight } from "next/font/google";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap" });
// the hero headline
const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata = {
  title: "Jonathan Okwudili — Product Engineer",
  description:
    "Jonathan Okwudili, product engineer: making software fast, considered and smart. Experienced developer.",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0d" },
  ],
};

// A reload always starts at the top: the browser isn't allowed to restore the
// old scroll position, and a section link left in the address (#work) is dropped.
const startAtTop = `try{history.scrollRestoration="manual";var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){if(location.hash)history.replaceState(null,"",location.pathname+location.search);window.scrollTo(0,0);addEventListener("load",function(){window.scrollTo(0,0)})}}catch(e){}`;

// Pick light or dark before the page paints, so it never flashes: a saved
// choice wins, otherwise follow the device.
const setTheme = `try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${hand.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
        <script dangerouslySetInnerHTML={{ __html: startAtTop }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
