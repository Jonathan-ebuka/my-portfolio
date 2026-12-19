// Site content in one place. Edit text and links here.
import elara from "@/assets/img/project-elara.jpg";
import interio from "@/assets/img/project-interio.jpg";
import peniel from "@/assets/img/project-peniel.jpg";
import fidelity from "@/assets/img/project-fidelity.jpg";
import slyko from "@/assets/img/project-slyko.jpg";
import kofi from "@/assets/img/project-kofi.jpg";
import thepod from "@/assets/img/project-thepod.jpg";
import wabisabi from "@/assets/img/project-wabisabi.jpg";
import elaraMobile from "@/assets/img/project-elara-mobile.jpg";
import interioMobile from "@/assets/img/project-interio-mobile.jpg";
import penielMobile from "@/assets/img/project-peniel-mobile.jpg";
import fidelityMobile from "@/assets/img/project-fidelity-mobile.jpg";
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

// Projects, in the order they're shown (shuffled on purpose).
// `image` is a desktop screenshot (1600x900); `mobile` is a phone screenshot
// (390x844 at 2x). `kind` is the short label under each card.
export const projects = [
  {
    image: wabisabi,
    mobile: wabisabiMobile,
    title: "Wabi Sabi",
    kind: "Restaurant",
    note: "a site for a restaurant at The Federal Palace Hotel in Lagos.",
    live: "https://wabi-sabi-sooty.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/wabi-sabi",
  },
  {
    image: elara,
    mobile: elaraMobile,
    title: "Elara Haus",
    kind: "Wellness studio",
    note: "a site for an aesthetics, beauty and wellness studio in Lagos.",
    live: "https://elara-xi-fawn.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/elara",
  },
  {
    image: fidelity,
    mobile: fidelityMobile,
    title: "Fidelity Banking",
    kind: "Banking app",
    note: "an online banking app with transfers, bill pay and cards.",
    live: "https://bankin-gilt.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/bankin",
  },
  {
    image: kofi,
    mobile: kofiMobile,
    title: "KọFi",
    kind: "Coffee shop",
    note: "a site for a specialty coffee shop serving fresh juices and clean bites.",
    live: "https://kofi-sigma.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/kofi",
  },
  {
    image: interio,
    mobile: interioMobile,
    title: "Interior by Brea",
    kind: "Interior studio",
    note: "a website for an interior design studio in Lagos.",
    live: "https://interio-bybrea.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/interio_bybrea",
  },
  {
    image: thepod,
    mobile: thepodMobile,
    title: "The Pod",
    kind: "Photography studio",
    note: "a site for a minimalist photography studio in Lekki, Lagos.",
    live: "https://thepod-mocha.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/thepod",
  },
  {
    image: slyko,
    mobile: slykoMobile,
    title: "Slyko Living",
    kind: "Furniture store",
    note: "an online furniture store with a shop and cart.",
    live: "https://slyko-living.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/my-bank-app",
  },
  {
    image: peniel,
    mobile: penielMobile,
    title: "Peniel Makambo",
    kind: "Stylist portfolio",
    note: "a portfolio site for a fashion stylist based in Ireland.",
    live: "https://peniel-r21a.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/peniel",
  },
];
