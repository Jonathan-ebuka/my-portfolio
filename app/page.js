import { projects, socials, availability } from "@/components/data";

// Blank starting point for the new design. It only lists the content from
// components/data.js, so you can see it's all still wired up.
export default function Page() {
  return (
    <main style={{ padding: "2rem", maxWidth: 720 }}>
      <h1>Jonathan Okwudili</h1>
      <p>{availability}</p>

      <h2 style={{ marginTop: "2rem" }}>Work</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.title}>
            <a href={p.live}>{p.title}</a>: {p.note}
          </li>
        ))}
      </ul>

      <h2 style={{ marginTop: "2rem" }}>Contact</h2>
      <ul>
        {socials.map((s) => (
          <li key={s.label}>
            <a href={s.href}>{s.label}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
