"use client";

import { useEffect, useRef } from "react";

// The island's liquid morph. The player's glass is cut out with a clip-path
// that's redrawn every frame: a squircle whose sides can bulge out (the
// squash-and-stretch) or pinch in (the concave stage). Its width, height,
// side curve, corner radius and colour flood each ride their own spring, so
// opening runs through the stages and an interruption simply heads back.
//
//   1  stretch  the pill squashes wide and floods with the song's colour
//   2  expand   it widens into a pinched squircle; title, artist and + fade in
//   3  bloom    the height springs open with an overshoot; label and times appear
//   4  settle   the sides flatten into a clean card; scrubber and controls appear
//
// Closing plays the same stages backwards, and only hides the player once the
// shape has settled back onto the pill.

const KAPPA = 0.552; // makes a cubic curve match a quarter circle

// the outline as SVG path data; squircle() wraps it for clip-path
function squircleD({ x0, y0, x1, y1, r, bow }, ox = 0, oy = 0) {
  const X0 = x0 + ox,
    X1 = x1 + ox,
    Y0 = y0 + oy,
    Y1 = y1 + oy;
  const cx = (X0 + X1) / 2;
  const cy = (Y0 + Y1) / 2;
  const k = r * KAPPA;
  const side = bow; // left and right edges
  const cap = bow * 0.5; // top and bottom edges move half as much
  const n = (v) => v.toFixed(2);
  return (
    `M${n(X0 + r)},${n(Y0)}` +
    ` Q${n(cx)},${n(Y0 - cap)} ${n(X1 - r)},${n(Y0)}` +
    ` C${n(X1 - r + k)},${n(Y0)} ${n(X1)},${n(Y0 + r - k)} ${n(X1)},${n(Y0 + r)}` +
    ` Q${n(X1 + side)},${n(cy)} ${n(X1)},${n(Y1 - r)}` +
    ` C${n(X1)},${n(Y1 - r + k)} ${n(X1 - r + k)},${n(Y1)} ${n(X1 - r)},${n(Y1)}` +
    ` Q${n(cx)},${n(Y1 + cap)} ${n(X0 + r)},${n(Y1)}` +
    ` C${n(X0 + r - k)},${n(Y1)} ${n(X0)},${n(Y1 - r + k)} ${n(X0)},${n(Y1 - r)}` +
    ` Q${n(X0 - side)},${n(cy)} ${n(X0)},${n(Y0 + r)}` +
    ` C${n(X0)},${n(Y0 + r - k)} ${n(X0 + r - k)},${n(Y0)} ${n(X0 + r)},${n(Y0)} Z`
  );
}

const squircle = (rect, ox, oy) => `path("${squircleD(rect, ox, oy)}")`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

export default function useLiquidMorph({ open, box, pill, shape, shadow, rim, body, flood, onStage }) {
  const s = useRef(null);

  // one-time set-up: the spring values and the frame loop
  if (!s.current) {
    const spring = (x) => ({ x, v: 0, t: x, k: 300, c: 25 });
    s.current = {
      phase: "closed",
      geo: null,
      timers: [],
      raf: 0,
      last: 0,
      v: {
        w: spring(0),
        h: spring(0),
        r: spring(0),
        b: spring(0),
        f: spring(0),
      },
    };
  }

  useEffect(() => {
    const st = s.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // where the pill and the finished card sit, inside the player's box
    const measure = () => {
      const B = box.current.getBoundingClientRect();
      const P = pill.current.getBoundingClientRect();
      const css = getComputedStyle(box.current);
      const mx = parseFloat(css.paddingLeft) || 0;
      const my = parseFloat(css.paddingTop) || 0;
      const R = parseFloat(css.getPropertyValue("--r")) || 30;
      st.geo = {
        mx,
        my,
        R,
        pill: { x: P.left - B.left, y: P.top - B.top, w: P.width, h: P.height },
        card: { x: mx, y: my, w: B.width - 2 * mx, h: B.height - 2 * my },
      };
    };

    const set = (name, t, k, c) => Object.assign(st.v[name], { t, k, c });
    const snap = (name, x) => Object.assign(st.v[name], { x, t: x, v: 0 });

    const draw = () => {
      const { pill: P, card: C, mx, my } = st.geo;
      const { w, h, r, b, f } = st.v;
      // centre and top glide from the pill's to the card's as the shape grows
      const gw = clamp((w.x - P.w) / (C.w - P.w || 1), 0, 1);
      const cx = lerp(P.x + P.w / 2, C.x + C.w / 2, gw);
      const top = h.x < P.h ? P.y + (P.h - h.x) / 2 : lerp(P.y, C.y, clamp((h.x - P.h) / (C.h - P.h || 1), 0, 1));
      const rect = {
        x0: cx - w.x / 2,
        x1: cx + w.x / 2,
        y0: top,
        y1: top + h.x,
        r: clamp(r.x, 0, Math.min(w.x, h.x) / 2),
        bow: b.x,
      };
      const outline = squircle(rect);
      shape.current.style.clipPath = outline;
      shadow.current.style.clipPath = outline;
      rim.current?.setAttribute("d", squircleD(rect));
      body.current.style.clipPath = squircle(rect, -mx, -my);
      flood.current.style.opacity = clamp(f.x, 0, 1).toFixed(3);
    };

    const loop = (now) => {
      const dt = Math.min(0.032, (now - (st.last || now)) / 1000 || 1 / 60);
      st.last = now;
      let moving = false;
      for (const sp of Object.values(st.v)) {
        // a damped spring: pulled toward its target, slowed by friction
        const a = -sp.k * (sp.x - sp.t) - sp.c * sp.v;
        sp.v += a * dt;
        sp.x += sp.v * dt;
        if (Math.abs(sp.x - sp.t) > 0.05 || Math.abs(sp.v) > 0.05) moving = true;
        else {
          sp.x = sp.t;
          sp.v = 0;
        }
      }
      draw();
      if (moving || st.timers.length) st.raf = requestAnimationFrame(loop);
      else {
        st.raf = 0;
        if (st.phase === "closing") finishClose();
      }
    };

    const run = () => {
      if (!st.raf) {
        st.last = 0;
        st.raf = requestAnimationFrame(loop);
      }
    };

    const later = (ms, fn) => {
      const id = setTimeout(() => {
        st.timers = st.timers.filter((t) => t !== id);
        fn();
        run();
      }, ms);
      st.timers.push(id);
    };

    const clearTimers = () => {
      st.timers.forEach(clearTimeout);
      st.timers = [];
    };

    const setPhase = (p) => {
      st.phase = p;
      box.current.dataset.morph = p;
    };

    function finishClose() {
      setPhase("closed");
      pill.current.classList.remove("is-morphing");
      onStage(0);
    }

    if (!box.current || !pill.current) return;
    clearTimers();

    if (open) {
      if (st.phase === "closed" || !st.geo) {
        measure();
        const { pill: P } = st.geo;
        snap("w", P.w);
        snap("h", P.h);
        snap("r", P.h / 2);
        snap("b", 0);
        snap("f", 0);
        draw();
      }
      const { pill: P, card: C, R } = st.geo;
      setPhase("opening");
      pill.current.classList.add("is-morphing");

      if (reduce) {
        snap("w", C.w);
        snap("h", C.h);
        snap("r", R);
        snap("b", 0);
        snap("f", 0);
        draw();
        setPhase("open");
        onStage(4);
        return;
      }

      // 1 stretch: squash wide and short, bulging, flooded with colour
      onStage(1);
      set("w", P.w * 1.32, 700, 22);
      set("h", P.h * 0.78, 700, 22);
      set("b", 6, 500, 20);
      set("f", 1, 500, 40);
      run();
      // 2 expand: out to full width as a pinched squircle, half height
      later(120, () => {
        onStage(2);
        set("w", C.w, 230, 22);
        set("h", C.h * 0.52, 260, 24);
        set("r", R, 260, 26);
        set("b", -7, 220, 16);
        set("f", 0, 90, 19);
      });
      // 3 bloom: the height springs open with a damped overshoot
      later(330, () => {
        onStage(3);
        set("h", C.h, 170, 12);
        set("b", -2, 180, 16);
      });
      // 4 settle: the sides flatten into a clean card
      later(520, () => {
        onStage(4);
        set("b", 0, 150, 14);
        setPhase("open");
      });
    } else {
      if (st.phase === "closed" || !st.geo) return;
      const { pill: P, card: C } = st.geo;
      setPhase("closing");

      if (reduce) {
        finishClose();
        return;
      }

      // the same stages, backwards
      onStage(3);
      later(70, () => {
        onStage(2);
        set("h", C.h * 0.52, 280, 26);
        set("b", -6, 260, 20);
      });
      later(200, () => {
        onStage(1);
        set("w", P.w * 1.18, 300, 24);
        set("h", P.h * 0.86, 300, 24);
        set("r", P.h / 2, 300, 26);
        set("b", 4, 300, 20);
        set("f", 1, 300, 30);
      });
      later(360, () => {
        onStage(0);
        set("w", P.w, 520, 26);
        set("h", P.h, 520, 26);
        set("b", 0, 400, 24);
        set("f", 0, 300, 30);
      });
      run();
    }
  }, [open, box, pill, shape, shadow, rim, body, flood, onStage]);

  // keep the finished card the right size when the window or its content changes
  useEffect(() => {
    const st = s.current;
    const refit = () => {
      if (st.phase !== "open" || !box.current) return;
      const B = box.current.getBoundingClientRect();
      const { mx, my } = st.geo;
      st.geo.card = { x: mx, y: my, w: B.width - 2 * mx, h: B.height - 2 * my };
      const P = pill.current.getBoundingClientRect();
      st.geo.pill = {
        x: P.left - B.left,
        y: P.top - B.top,
        w: P.width,
        h: P.height,
      };
      for (const [name, x] of [
        ["w", st.geo.card.w],
        ["h", st.geo.card.h],
      ])
        Object.assign(st.v[name], { x, t: x, v: 0 });
      const { w, h, r, b } = st.v;
      const C = st.geo.card;
      const rect = {
        x0: C.x,
        x1: C.x + w.x,
        y0: C.y,
        y1: C.y + h.x,
        r: r.x,
        bow: b.x,
      };
      shape.current.style.clipPath = squircle(rect);
      shadow.current.style.clipPath = squircle(rect);
      rim.current?.setAttribute("d", squircleD(rect));
      body.current.style.clipPath = squircle(rect, -mx, -my);
    };
    const ro = new ResizeObserver(refit);
    if (body.current) ro.observe(body.current);
    window.addEventListener("resize", refit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", refit);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [box, pill, shape, shadow, rim, body]);
}
