import { email, socials } from "@/components/data";
import { ArrowIcon, MailIcon, socialIcons } from "@/components/Icons";

// The last word: a big centred question, one line about what you'll get, a
// clear way to start, and the places to find you.
export default function Contact() {
  const links = socials.filter((s) => s.external);
  return (
    <section className="finale" id="contact">
      <h2 className="finale__title">Got an idea worth building?</h2>
      <p className="finale__lead">
        I take <span>rough ideas</span> all the way to <span>finished,</span> considered products{" "}
        <span>that people love to use.</span>
      </p>

      <a href={`mailto:${email}?subject=New%20project`} className="finale__cta">
        Start a project <ArrowIcon />
      </a>

      <ul className="finale__row">
        <li>
          <a href={`mailto:${email}`} aria-label="Send an email">
            <MailIcon />
            <span className="finale__label">Send an email</span>
          </a>
        </li>
        {links.map((s) => {
          const Icon = socialIcons[s.label];
          return (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                <Icon />
                <span className="finale__label">{s.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
