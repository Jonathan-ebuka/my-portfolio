// Site content in one place. Edit text and links here.
import elara from "@/assets/img/project-elara.jpg";
import peniel from "@/assets/img/project-peniel.jpg";
import slyko from "@/assets/img/project-slyko.jpg";
import kofi from "@/assets/img/project-kofi.jpg";
import thepod from "@/assets/img/project-thepod.jpg";
import wabisabi from "@/assets/img/project-wabisabi.jpg";
import elaraMobile from "@/assets/img/project-elara-mobile.jpg";
import penielMobile from "@/assets/img/project-peniel-mobile.jpg";
import slykoMobile from "@/assets/img/project-slyko-mobile.jpg";
import kofiMobile from "@/assets/img/project-kofi-mobile.jpg";
import thepodMobile from "@/assets/img/project-thepod-mobile.jpg";
import wabisabiMobile from "@/assets/img/project-wabisabi-mobile.jpg";

export const email = "okwudiliebuka405@gmail.com";

// Years of experience, shown in the hero stamp, About, the ticker and the
// page description. Change the number here to update it everywhere.
export const experience = { years: 4 };

// Shown in the About section: open to jobs as well as freelance work.
export const availability = "Open to full-time roles & freelance projects";

// Contact links shown in the menu, contact section and footer.
// `external` links open in a new tab; the email link opens the mail app.
export const socials = [
  { label: "GitHub", href: "https://github.com/Jonathan-ebuka", external: true },
  { label: "Instagram", href: "https://www.instagram.com/iamokwudilijonathan", external: true },
  { label: "Email", href: `mailto:${email}`, external: false },
];

// Your name, and the short name shown in the nav.
export const name = "Jonathan Okwudili";
export const wordmark = "Jonathan";

// Where you are: the sidebar shows your local time here.
export const location = { city: "Lagos", timeZone: "Africa/Lagos" };

// Music in the header island. Paste a Spotify playlist link here, like
// "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M". Leave it empty
// and the island shows a "Start a project" button instead.
export const music = {
  title: "Listen to my daily playlist",
  spotifyPlaylist: "https://open.spotify.com/playlist/1IlY0KpCr9JiguRGImegb6",
};

// Sidebar links: each id matches a section on the page.
export const nav = [
  { id: "work", label: "Work" },
  { id: "stack", label: "Toolkit" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export const stack = {
  product: ["Figma", "Wireframes & prototypes", "Design systems", "Responsive design", "User flows"],
  frontEnd: ["HTML", "CSS", "Tailwind CSS", "JavaScript", "TypeScript", "React", "Next.js"],
  backend: ["Node.js", "REST APIs", "Authentication", "MongoDB", "Supabase", "Firebase"],
  ai: ["AI-assisted coding", "AI API integration", "AI agent development", "AI automation & workflow engineering"],
  shipping: ["Git", "GitHub", "GitLab", "Vercel", "Performance", "SEO"],
};

// Your photo.
export { default as photo } from "@/assets/img/jonathan.png";

// A screen recording in public/video: the video, a still for before it plays,
// the same recording as an animated WebP (for phones in Low Power Mode, which
// won't play video), and its length in milliseconds.
const clip = (name, ms) => ({
  src: `/video/${name}.mp4`,
  poster: `/video/${name}.jpg`,
  anim: `/video/${name}.webp`,
  ms,
});

// Projects, in the order they're shown (shuffled on purpose).
// `image` is a desktop screenshot (1600x900); `mobile` is a phone screenshot
// (390x844 at 2x). `phone` and `desktop` are screen recordings of the live
// site, recorded at the card's own shape, that play in place of those.
// `kind` is the short label under each card.
export const projects = [
  {
    image: wabisabi,
    mobile: wabisabiMobile,
    phone: clip("wabi-sabi-mobile", 7967),
    desktop: clip("wabi-sabi-desktop", 8367),
    title: "Wabi Sabi",
    kind: "Restaurant",
    note: "a site for a restaurant at The Federal Palace Hotel in Lagos.",
    live: "https://wabi-sabi-sooty.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/wabi-sabi",
  },
  {
    image: elara,
    mobile: elaraMobile,
    phone: clip("elara-mobile", 7633),
    desktop: clip("elara-desktop", 7667),
    title: "Elara Haus",
    kind: "Wellness studio",
    note: "a site for an aesthetics, beauty and wellness studio in Lagos.",
    live: "https://elara-xi-fawn.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/elara",
  },
  {
    image: kofi,
    mobile: kofiMobile,
    phone: clip("kofi-mobile", 8000),
    desktop: clip("kofi-desktop", 8333),
    title: "KọFi",
    kind: "Coffee shop",
    note: "a site for a specialty coffee shop serving fresh juices and clean bites.",
    live: "https://kofi-sigma.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/kofi",
  },
  {
    image: thepod,
    mobile: thepodMobile,
    phone: clip("the-pod-mobile", 7467),
    desktop: clip("the-pod-desktop", 6167),
    title: "The Pod",
    kind: "Photography studio",
    note: "a site for a minimalist photography studio in Lekki, Lagos.",
    live: "https://thepod-mocha.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/thepod",
  },
  {
    image: slyko,
    mobile: slykoMobile,
    phone: clip("slyko-mobile", 7267),
    desktop: clip("slyko-desktop", 7467),
    title: "Slyko Living",
    kind: "Furniture store",
    note: "an online furniture store with a shop and cart.",
    live: "https://slyko-living.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/my-bank-app",
  },
  {
    image: peniel,
    mobile: penielMobile,
    phone: clip("peniel-mobile", 8233),
    desktop: clip("peniel-desktop", 8333),
    title: "Peniel Makambo",
    kind: "Stylist portfolio",
    note: "a portfolio site for a fashion stylist based in Ireland.",
    live: "https://peniel-r21a.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/peniel",
  },
];
