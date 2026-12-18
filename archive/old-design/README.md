# Old design (archived)

The previous portfolio design, kept for reference while the new one is built.
Nothing in this folder is used by the site: Next.js only builds what `app/`
imports.

Files keep the paths they had in the project, under `archive/old-design/`:

- `app/`: the old `page.js`, `layout.js` (fonts: Anton, Geist, Geist Mono) and `globals.css`
- `components/`: every section and effect (Hero, Marquee, Header, Work, About,
  Contact, Footer, the experience stamp, squiggles, typewriter, smooth scroll, reveal-on-scroll)
- `assets/img/`: the cherub and the hero line art
- `public/cursors/`: the pixel cursors
- `text info`: placeholder template text that was in the repo root

Still live, outside this folder: `components/data.js` (your details and the
eight projects), the project screenshots and your photo in `assets/img/`, and
`app/icon.png`.

The old design also used the `lenis` and `remixicon` packages, which were
removed from `package.json`. To bring a component back, move it into
`components/`, delete its "ARCHIVED" comment, and reinstall any package it uses.
