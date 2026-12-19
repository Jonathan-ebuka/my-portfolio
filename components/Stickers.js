"use client";

import { useEffect, useRef } from "react";

const WORDS = ["THANKS", "FOR", "VISITING", "SAY HI", "JONATHAN", "LAGOS", "HIRE ME", "NEXT.JS", "REACT", "HELLO"];
const COLOURS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#f97316"];

// When you reach the bottom, little stickers rain down and pile up.
// You can push them around with your mouse or finger.
export default function Stickers({ children }) {
  const box = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current;
    let cleanup = () => {};
    let started = false;

    const start = async () => {
      started = true;
      const Matter = (await import("matter-js")).default;
      const { Engine, Bodies, Composite, Runner, Body, Query, Constraint } = Matter;

      const c = canvas.current;
      const ctx = c.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let W = el.clientWidth;
      const H = el.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.scale(dpr, dpr);

      const engine = Engine.create({ gravity: { y: 1 } });
      const wall = { isStatic: true, render: { visible: false } };
      // The ground is the top of the big "LET'S WORK TOGETHER" line, so the
      // stickers land and rest on the letters rather than burying them.
      // (Its capitals start about 0.09em below the top of its box.)
      const big = el.querySelector(".footer__big");
      const ground = big ? big.offsetTop + parseFloat(getComputedStyle(big).fontSize) * 0.09 : H;
      const walls = [
        Bodies.rectangle(W / 2, ground + 25, W * 2, 50, wall),
        Bodies.rectangle(-25, H / 2, 50, H * 4, wall),
        Bodies.rectangle(W + 25, H / 2, 50, H * 4, wall),
      ];
      Composite.add(engine.world, walls);

      const small = W < 600;
      const COUNT = small ? 22 : 40; // enough for a little pile, not a heap
      const font = small ? 9 : 11;
      ctx.font = `700 ${font}px ui-sans-serif, system-ui, sans-serif`;

      const items = [];
      for (let i = 0; i < COUNT; i++) {
        const colour = COLOURS[i % COLOURS.length];
        const x = W * 0.08 + Math.random() * W * 0.84;
        const y = -40 - i * 18;
        let body;
        if (i % 4 === 3) {
          const r = small ? 5 : 7;
          body = Bodies.circle(x, y, r, { restitution: 0.3, friction: 0.4 });
          items.push({ body, colour, r });
        } else {
          const word = WORDS[i % WORDS.length];
          const w = ctx.measureText(word).width + (small ? 10 : 14);
          const h = small ? 15 : 19;
          body = Bodies.rectangle(x, y, w, h, { chamfer: { radius: 3 }, restitution: 0.2, friction: 0.5 });
          Body.setAngle(body, (Math.random() - 0.5) * 2);
          items.push({ body, colour, word, w, h });
        }
        Composite.add(engine.world, body);
      }

      // Drag a sticker with your mouse or finger. The canvas lets taps and
      // clicks through to the links under it; only a press that lands on a
      // sticker is taken over (and stops the page scrolling while you drag).
      const area = el.closest(".finale-wrap") || el;
      const bodies = items.map((it) => it.body);
      let grab = null;
      const at = (e) => {
        const r = c.getBoundingClientRect();
        const t = e.touches ? e.touches[0] : e;
        return { x: t.clientX - r.left, y: t.clientY - r.top };
      };
      const down = (e) => {
        const p = at(e);
        const hit = Query.point(bodies, p)[0];
        if (!hit) return;
        e.preventDefault();
        const off = { x: p.x - hit.position.x, y: p.y - hit.position.y };
        const cos = Math.cos(-hit.angle), sin = Math.sin(-hit.angle);
        grab = Constraint.create({
          pointA: p,
          bodyB: hit,
          pointB: { x: off.x * cos - off.y * sin, y: off.x * sin + off.y * cos },
          stiffness: 0.2,
          damping: 0.1,
          length: 0,
        });
        Composite.add(engine.world, grab);
      };
      const move = (e) => {
        if (!grab) return;
        e.preventDefault();
        const p = at(e);
        grab.pointA.x = p.x;
        grab.pointA.y = p.y;
      };
      const up = () => {
        if (!grab) return;
        Composite.remove(engine.world, grab);
        grab = null;
      };
      area.addEventListener("mousedown", down);
      area.addEventListener("touchstart", down, { passive: false });
      window.addEventListener("mousemove", move);
      window.addEventListener("touchmove", move, { passive: false });
      window.addEventListener("mouseup", up);
      window.addEventListener("touchend", up);
      window.addEventListener("touchcancel", up);
      const unbind = () => {
        area.removeEventListener("mousedown", down);
        area.removeEventListener("touchstart", down);
        window.removeEventListener("mousemove", move);
        window.removeEventListener("touchmove", move);
        window.removeEventListener("mouseup", up);
        window.removeEventListener("touchend", up);
        window.removeEventListener("touchcancel", up);
      };

      const runner = Runner.create();
      Runner.run(runner, engine);

      let raf;
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const it of items) {
          const { x, y } = it.body.position;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(it.body.angle);
          ctx.fillStyle = it.colour;
          if (it.r) {
            ctx.beginPath();
            ctx.arc(0, 0, it.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.roundRect(-it.w / 2, -it.h / 2, it.w, it.h, 3);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.fillText(it.word, 0, 0.5);
          }
          ctx.restore();
        }
        raf = requestAnimationFrame(draw);
      };
      draw();

      cleanup = () => {
        cancelAnimationFrame(raf);
        Runner.stop(runner);
        unbind();
        Engine.clear(engine);
      };
    };

    const io = new IntersectionObserver(([e]) => e.isIntersecting && !started && start(), { threshold: 0.45 });
    io.observe(el.closest(".finale-wrap") || el);
    return () => {
      io.disconnect();
      cleanup();
    };
  }, []);

  return (
    <div className="stickers" ref={box} aria-hidden="true">
      {children}
      <canvas ref={canvas} />
    </div>
  );
}
