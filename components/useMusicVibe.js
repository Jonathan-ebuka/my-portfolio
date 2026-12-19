"use client";

import { useEffect, useRef } from "react";

// Makes the player's colours move with the music.
//
// Each song gets its own palette, read from its cover art. While it plays, three
// soft blobs of those colours drift around the bottom of the card. When the
// browser lets us listen to the audio (the preview server has to allow it),
// the bass, mids and highs push the blobs, swell them on the beat and speed them
// up in busy passages, so a slow song sways and a loud one bounces. When it
// doesn't, they still flow, just at an even pace.

const palettes = new Map();

// three vivid colours from a cover: bucket the pixels by hue, weight each by how
// colourful it is, and take the strongest buckets that differ enough
function readPalette(src) {
  if (palettes.has(src)) return palettes.get(src);
  const job = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const n = 32;
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0, n, n);
        const px = g.getImageData(0, 0, n, n).data;
        const buckets = Array.from({ length: 18 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
        for (let i = 0; i < px.length; i += 4) {
          const [h, s, l] = hsl(px[i], px[i + 1], px[i + 2]);
          const w = s * (1 - Math.abs(l - 0.55) * 1.6);
          if (w <= 0.05) continue;
          const k = buckets[Math.floor(h * 18) % 18];
          k.w += w;
          k.r += px[i] * w;
          k.g += px[i + 1] * w;
          k.b += px[i + 2] * w;
        }
        const ranked = buckets
          .map((k, i) => ({ ...k, i }))
          .filter((k) => k.w > 0)
          .sort((a, b) => b.w - a.w);
        const picked = [];
        for (const k of ranked) {
          if (picked.every((p) => Math.min(Math.abs(p.i - k.i), 18 - Math.abs(p.i - k.i)) >= 2)) picked.push(k);
          if (picked.length === 3) break;
        }
        resolve(picked.length ? picked.map((k) => vivid(k.r / k.w, k.g / k.w, k.b / k.w)) : null);
      } catch {
        resolve(null);
      }
    };
    img.src = src;
  });
  palettes.set(src, job);
  return job;
}

function hsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}

// push a colour towards bright and saturated, so it glows on the dark glass
function vivid(r, g, b) {
  const [h, s, l] = hsl(r, g, b);
  return `hsl(${Math.round(h * 360)} ${Math.round(Math.min(1, s * 1.25 + 0.15) * 100)}% ${Math.round(
    Math.min(0.68, Math.max(0.5, l)) * 100,
  )}%)`;
}

// where each blob wanders (a slow figure-of-eight), and how strongly each band moves it
const paths = [
  { ax: 0.32, ay: 0.12, fx: 0.7, fy: 1.1, cx: 0.22, cy: 0.82, band: 0 },
  { ax: 0.28, ay: 0.14, fx: 0.9, fy: 0.6, cx: 0.75, cy: 0.88, band: 1 },
  { ax: 0.36, ay: 0.1, fx: 0.5, fy: 1.3, cx: 0.5, cy: 0.7, band: 2 },
];

const iOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export default function useMusicVibe({ audio, playing, cover, box, fluid }) {
  const graph = useRef(null); // { ctx, analyser, data }; analyser once we can listen
  const level = useRef({ bands: [0, 0, 0], beat: 0, avg: 0, phase: 0 });

  // the song's palette, set as --c1..--c3 on the player
  useEffect(() => {
    let live = true;
    const el = box.current;
    if (!cover || !el) return;
    readPalette(cover).then((p) => {
      if (!live || !p) return;
      p.forEach((c, i) => el.style.setProperty(`--c${i + 1}`, c));
    });
    return () => {
      live = false;
    };
  }, [cover, box]);

  // the motion
  useEffect(() => {
    const blobs = fluid.current ? [...fluid.current.children] : [];
    if (!playing || !blobs.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf;
    let last = performance.now();
    const L = level.current;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const G = graph.current?.analyser ? graph.current : null;
      let bands;
      if (G) {
        G.analyser.getByteFrequencyData(G.data);
        const avg = (a, b) => {
          let s = 0;
          for (let i = a; i < b; i++) s += G.data[i];
          return s / (b - a) / 255;
        };
        bands = [avg(1, 6), avg(6, 40), avg(40, 120)];
      } else {
        // no ears: a calm, even pulse
        const t = now / 1000;
        bands = [
          0.45 + 0.15 * Math.sin(t * 2.1),
          0.4 + 0.12 * Math.sin(t * 1.3 + 1),
          0.35 + 0.1 * Math.sin(t * 3.1 + 2),
        ];
      }
      // quick to rise, slow to fall, like a VU meter
      bands.forEach((v, i) => {
        const k = v > L.bands[i] ? 0.45 : 0.08;
        L.bands[i] += (v - L.bands[i]) * k;
      });
      // a beat is a bass jump well above its recent average
      L.avg += (bands[0] - L.avg) * 0.03;
      if (G && bands[0] > L.avg * 1.25 + 0.06) L.beat = 1;
      L.beat *= Math.pow(0.02, dt);
      const energy = (L.bands[0] + L.bands[1] + L.bands[2]) / 3;
      // busier music, faster drift
      L.phase += dt * (0.35 + energy * 1.6);

      blobs.forEach((el, i) => {
        const p = paths[i];
        const b = L.bands[p.band];
        const x = (p.cx + p.ax * Math.sin(L.phase * p.fx + i * 2)) * 100;
        const y = (p.cy + p.ay * Math.sin(L.phase * p.fy + i)) * 100;
        const s = 0.75 + b * 0.7 + (i === 0 ? L.beat * 0.35 : L.beat * 0.12);
        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqh) scale(${s.toFixed(3)})`;
        el.style.opacity = (0.55 + b * 0.45).toFixed(3);
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, fluid]);

  // Step one, from the play button's click: wake an audio context (browsers only
  // allow that inside a tap).
  const wake = () => {
    // tell iOS this is music, so it keeps playing with the screen locked or
    // another app open
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {}
    // iPhones pause anything routed through an audio context once you leave
    // the page, so there the music plays straight out and the colours keep a
    // calm pulse instead of following the beat
    if (iOS()) return;
    if (graph.current) return graph.current.ctx.resume?.();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      graph.current = { ctx: new AC(), analyser: null, data: null };
      graph.current.ctx.resume?.();
    } catch {}
  };

  // Step two, once the song is actually playing: plug the analyser in. Only for
  // audio that loaded with CORS, since wiring up audio the browser won't let us
  // read would silence it, and only while the context runs, for the same reason.
  const plugIn = () => {
    const a = audio.current;
    const G = graph.current;
    if (!G || G.analyser || !a || a.crossOrigin !== "anonymous" || G.ctx.state !== "running") return;
    try {
      const src = G.ctx.createMediaElementSource(a);
      const analyser = G.ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      src.connect(analyser);
      analyser.connect(G.ctx.destination);
      G.analyser = analyser;
      G.data = new Uint8Array(analyser.frequencyBinCount);
    } catch {}
  };

  // the preview server refused CORS: drop it and carry on without ears
  const refused = () => {
    const a = audio.current;
    if (!a || a.crossOrigin !== "anonymous" || graph.current?.analyser) return false;
    a.removeAttribute("crossorigin");
    return true;
  };

  return { wake, plugIn, refused };
}
