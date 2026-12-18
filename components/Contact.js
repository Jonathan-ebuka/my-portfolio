import { email, socials } from "@/components/data";
import { ArrowIcon } from "@/components/Icons";

export default function Contact() {
  return (
    <section className="block" id="contact">
      <h2>Got a project in mind?</h2>
      <p className="sub">
        I&apos;d love to hear about it. <a href={`mailto:${email}`} className="ink underline">{email}</a>
      </p>

      <ul className="pills">
        <li>
          <a href={`mailto:${email}`} className="pill">
            <span className="dot" aria-hidden="true" />
            Send an email
          </a>
        </li>
        {socials
          .filter((s) => s.external)
          .map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="pill">
                {s.label} <ArrowIcon />
              </a>
            </li>
          ))}
      </ul>

      <p className="say-hi" aria-hidden="true">
        <svg width="34" height="22" viewBox="0 0 34 22" fill="none">
          <path d="M32 19C22 21 9 18 4 4m0 0L2 10m2-6 6 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        go on, say hi
      </p>
    </section>
  );
}
