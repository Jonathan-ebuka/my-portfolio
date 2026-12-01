// Site content in one place. Edit text and links here.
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

export const nav = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export const stack = {
  frontEnd: ["HTML", "CSS", "Tailwind CSS", "JavaScript", "TypeScript", "React", "Next.js", "Git", "GitHub", "GitLab"],
  backend: ["Node.js", "MongoDB", "Supabase", "Firebase"],
  ai: ["AI-assisted coding", "AI API integration", "AI agent development", "AI automation & workflow engineering"],
};
