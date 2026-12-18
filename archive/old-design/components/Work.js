// ARCHIVED: part of the old portfolio design (Dec 2026). Not used by the site.
// Kept for reference only; see archive/old-design/README.md.

import Image from "next/image";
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

// To add a project, add an entry here. The order is shuffled on purpose.
// `image` is a desktop screenshot (1600x900); `mobile` is a phone screenshot
// (390x844 at 2x), shown instead on screens 900px wide and under.
const projects = [
  {
    image: wabisabi,
    mobile: wabisabiMobile,
    title: "Wabi Sabi",
    note: "a site for a restaurant at The Federal Palace Hotel in Lagos.",
    live: "https://wabi-sabi-sooty.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/wabi-sabi",
  },
  {
    image: elara,
    mobile: elaraMobile,
    title: "Elara Haus",
    note: "a site for an aesthetics, beauty and wellness studio in Lagos.",
    live: "https://elara-xi-fawn.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/elara",
  },
  {
    image: fidelity,
    mobile: fidelityMobile,
    title: "Fidelity Banking",
    note: "an online banking app with transfers, bill pay and cards.",
    live: "https://bankin-gilt.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/bankin",
  },
  {
    image: kofi,
    mobile: kofiMobile,
    title: "KọFi",
    note: "a site for a specialty coffee shop serving fresh juices and clean bites.",
    live: "https://kofi-sigma.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/kofi",
  },
  {
    image: interio,
    mobile: interioMobile,
    title: "Interior by Brea",
    note: "a website for an interior design studio in Lagos.",
    live: "https://interio-bybrea.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/interio_bybrea",
  },
  {
    image: thepod,
    mobile: thepodMobile,
    title: "The Pod",
    note: "a site for a minimalist photography studio in Lekki, Lagos.",
    live: "https://thepod-mocha.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/thepod",
  },
  {
    image: slyko,
    mobile: slykoMobile,
    title: "Slyko Living",
    note: "an online furniture store with a shop and cart.",
    live: "https://slyko-living.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/my-bank-app",
  },
  {
    image: peniel,
    mobile: penielMobile,
    title: "Peniel Makambo",
    note: "a portfolio site for a fashion stylist based in Ireland.",
    live: "https://peniel-r21a.vercel.app/",
    repo: "https://github.com/Jonathan-ebuka/peniel",
  },
];

export default function Work() {
  return (
    <section className="work section" id="work">
      <h2 className="big-title" data-reveal>
        Work I&apos;m <br />
        proud of<span className="accent">.</span>
      </h2>

      <div className="work__pile">
        {projects.map((p, i) => (
          <article className="card" key={p.title} style={{ "--n": i }} data-reveal>
            <div className="card__head">
              <span className="card__num">{String(i + 1).padStart(2, "0")}</span>
              <p className="card__note">{p.note}</p>
              <div className="card__links">
                <a href={p.live} target="_blank" rel="noopener noreferrer">[ Live ]</a>
                <a href={p.repo} target="_blank" rel="noopener noreferrer">[ Code ]</a>
              </div>
            </div>
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="card__shot">
              <Image
                src={p.image}
                alt={`${p.title} screenshot`}
                className="card__img card__img--desktop"
                sizes="40vw"
              />
              <Image
                src={p.mobile}
                alt={`${p.title} on a phone`}
                className="card__img card__img--mobile"
                sizes="(max-width: 600px) 45vw, 30vw"
              />
            </a>
            <h3 className="card__title">{p.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
