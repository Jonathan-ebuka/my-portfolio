"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/components/data";

const SLIDE_MS = 4500;
const SLIDES = 2; // the phone view, then the desktop view

// True once the page has finished loading and had a moment to breathe, so the
// first play() isn't fired in the middle of page load.
let settledOnce = false;
function useSettled() {
  const [ok, setOk] = useState(settledOnce);
  useEffect(() => {
    if (ok) return;
    let t;
    const go = () => {
      t = setTimeout(() => {
        settledOnce = true;
        setOk(true);
      }, 1400);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", go);
    };
  }, [ok]);
  return ok;
}

// One screen recording on a card (the phone one or the desktop one).
//
// Started the way iPhone Safari is happiest with (and the way adenekan.me
// does it): nothing loads until it's needed, the first play waits until the
// page has settled, and if the phone says no it asks again the next time
// anything happens (a scroll, a touch, the video becoming ready). If the phone
// still refuses (Low Power Mode blocks all video), it swaps to the same
// recording as an animated WebP, which iPhone always plays.
function Clip({ clip, className, on, run, onEnd, onState }) {
  const video = useRef(null);
  const [still, setStill] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [why, setWhy] = useState("");
  const settled = useSettled();
  const lastRun = useRef(null);

  useEffect(() => onState({ still, rolling, why }), [still, rolling, why, onState]);

  useEffect(() => {
    const v = video.current;
    if (v) {
      v.muted = true;
      v.defaultMuted = true;
    }
  }, [still]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!on) {
      v.pause();
      return;
    }
    if (!settled) return;
    if (lastRun.current !== run) {
      if (v.readyState > 0 && v.currentTime > 0) v.currentTime = 0;
      lastRun.current = run;
    }
    const ask = () => {
      if (!v.paused && !v.ended) return;
      v.muted = true;
      const pr = v.play();
      if (pr)
        pr.then(() => setWhy("")).catch((err) => {
          setWhy(err?.name || "refused");
          if (err?.name === "NotAllowedError" && clip.anim) setStill(true);
        });
    };
    ask();
    let last = 0;
    const again = () => {
      const now = Date.now();
      if (now - last < 250) return;
      last = now;
      ask();
    };
    const opts = { capture: true, passive: true };
    const evs = ["touchstart", "touchend", "click", "scroll"];
    evs.forEach((e) => window.addEventListener(e, again, opts));
    v.addEventListener("canplay", ask);
    v.addEventListener("loadeddata", ask);

    // ready to play but still paused means the phone said no; if it's just
    // slow to download, give it longer before giving up
    let t2;
    const check = (late) => {
      if (!v.paused || !clip.anim) return;
      if (late || v.readyState >= 3) setStill(true);
      else t2 = setTimeout(() => check(true), 4000);
    };
    const t1 = setTimeout(() => check(false), 2500);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, again, opts));
      v.removeEventListener("canplay", ask);
      v.removeEventListener("loadeddata", ask);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [on, run, settled, still, clip.anim]);

  if (still)
    return (
      <img
        key={`anim-${run}`}
        src={on ? clip.anim : clip.poster}
        alt=""
        className={className}
        draggable={false}
        // the still shows underneath while the animated copy downloads
        style={{ background: `center / cover no-repeat url(${clip.poster})` }}
      />
    );

  return (
    <video
      ref={video}
      poster={clip.poster}
      className={className}
      muted
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      onPlaying={() => setRolling(true)}
      onPause={() => setRolling(false)}
      onEnded={() => {
        setRolling(false);
        onEnd();
      }}
    >
      <source src={clip.src} type="video/mp4" />
    </video>
  );
}

// One tall card. It opens the live site, and while it's the one in focus it
// plays the phone recording, then the desktop one, with dots and a play/pause
// ring.
function Card({ p, i, active, onPick }) {
  const isActive = i === active;
  const ref = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0); // restarts the ring and the recording
  const [states, setStates] = useState([{}, {}]);
  const [debug, setDebug] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    io.observe(ref.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    setDebug(/[?&]debug/.test(location.search));
    return () => io.disconnect();
  }, []);

  // a card that slides out of focus goes back to its phone view
  useEffect(() => {
    if (!isActive) setSlide(0);
  }, [isActive]);

  const running = isActive && playing && visible;
  const clips = [p.phone, p.desktop];
  const clip = clips[slide];
  const st = states[slide] || {};
  // how long this slide stays up: the recording's length, plus a little grace
  // while a video is still getting going
  const ms = clip ? (st.rolling || st.still ? clip.ms : clip.ms + 1500) : SLIDE_MS;

  const report = useRef([]);
  for (let n = 0; n < SLIDES; n++)
    report.current[n] ||= (x) =>
      setStates((all) => {
        const o = all[n] || {};
        if (o.still === x.still && o.rolling === x.rolling && o.why === x.why) return all;
        const next = [...all];
        next[n] = x;
        return next;
      });

  const advance = useCallback(() => {
    setSlide((s) => (s + 1) % SLIDES);
    setTick((t) => t + 1);
  }, []);

  // the timer moves on unless a real video is playing (its end moves on then)
  useEffect(() => {
    if (!running || (clip && st.rolling && !st.still)) return;
    const id = setTimeout(advance, ms);
    return () => clearTimeout(id);
  }, [running, slide, tick, ms, clip, st.rolling, st.still, advance]);

  const go = (n) => {
    setSlide(n);
    setTick((t) => t + 1);
  };

  const cls = (n) => `work-card__img work-card__img--${n === 0 ? "tall" : "wide"}${slide === n ? " is-on" : ""}`;

  return (
    <li
      ref={ref}
      className={`work-card${isActive ? " is-active" : ""}`}
      onClickCapture={(e) => {
        // a card off to the side slides to the centre first
        if (!isActive) {
          e.preventDefault();
          e.stopPropagation();
          onPick(i);
        }
      }}
    >
      <div className="work-card__frame">
        <a
          href={p.live}
          target="_blank"
          rel="noopener noreferrer"
          className="work-card__link"
          aria-label={`Visit ${p.title}`}
          tabIndex={isActive ? 0 : -1}
        >
          {clips.map((c, n) =>
            c ? (
              <Clip
                key={n}
                clip={c}
                className={cls(n)}
                on={running && slide === n}
                run={tick}
                onEnd={() => running && slide === n && advance()}
                onState={report.current[n]}
              />
            ) : (
              <Image key={n} src={n === 0 ? p.mobile : p.image} alt="" className={cls(n)} sizes="(max-width: 1023px) 80vw, 360px" />
            )
          )}
        </a>

        {debug && isActive && (
          <p className="work-card__debug">
            {slide === 0 ? "phone" : "desktop"}: {st.still ? "animated WebP (video refused)" : st.rolling ? "video playing" : "waiting"} {st.why}
          </p>
        )}

        <div className="work-card__controls">
          <span className="dots">
            {Array.from({ length: SLIDES }, (_, n) => (
              <button
                key={n}
                type="button"
                className={n === slide ? "is-on" : ""}
                onClick={() => go(n)}
                tabIndex={isActive ? 0 : -1}
                aria-label={n === 0 ? "Phone view" : "Desktop view"}
              />
            ))}
          </span>
          <button
            type="button"
            className={`ring${running ? " is-running" : ""}`}
            onClick={() => setPlaying((v) => !v)}
            tabIndex={isActive ? 0 : -1}
            aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" key={`${slide}-${tick}`} style={{ animationDuration: `${ms}ms` }} />
            </svg>
            <svg className="ring__icon" viewBox="0 0 24 24" aria-hidden="true">
              {playing ? <path d="M9 7v10M15 7v10" /> : <path d="M9 7l8 5-8 5z" fill="currentColor" />}
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}

// A centred carousel of tall cards. The card in the middle is sharp; the ones
// either side shrink, blur and turn slightly away.
//
// It doesn't use the browser's scroll-snap, which on iPhone jumps to the next
// card in a blink. Instead the row follows your finger, and when you let go it
// glides to the nearest card on a soft spring (like the music card's), so the
// move between projects is slow enough to see.

const SPRING = { k: 110, c: 19 }; // stiffness and damping: about 0.7s, a whisper of overshoot

export default function Work() {
  const view = useRef(null);
  const track = useRef(null);
  const [active, setActive] = useState(1);
  const activeRef = useRef(1);
  const pos = useRef({ x: 0, v: 0, to: 0, raf: 0 });
  const dragged = useRef(false);

  const cards = () => [...(track.current?.querySelectorAll(".work-card") ?? [])];

  // where the row has to sit for card i to be in the middle
  const xFor = useCallback((i) => {
    const card = cards()[i];
    if (!card || !view.current) return 0;
    return view.current.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
  }, []);

  // draw the row at x, and give each card its distance from the centre:
  // --s signed (-1 left, 1 right), --d unsigned, 0 in focus to 1 a card away
  const draw = useCallback((x) => {
    const el = track.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    const mid = view.current.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    cards().forEach((c, i) => {
      const span = c.offsetWidth + 20;
      const dx = c.offsetLeft + c.offsetWidth / 2 + x - mid;
      const sd = Math.max(-1.5, Math.min(1.5, dx / span));
      const d = Math.min(1, Math.abs(sd));
      // The centred card gets no filter and no 3D turn at all: iPhone Safari
      // draws a video inside a blurred or 3D-turned element as a blank box.
      if (d < 0.01) {
        c.style.transform = "none";
        c.style.filter = "none";
        c.style.opacity = "1";
      } else {
        c.style.transform = `perspective(1400px) rotateY(${(sd * -10).toFixed(2)}deg) scale(${(1 - d * 0.14).toFixed(4)})`;
        c.style.filter = `blur(${(d * 9).toFixed(2)}px)`;
        c.style.opacity = (1 - d * 0.2).toFixed(3);
      }
      if (Math.abs(dx) < bestD) {
        bestD = Math.abs(dx);
        best = i;
      }
    });
    if (best !== activeRef.current) {
      activeRef.current = best;
      setActive(best);
    }
  }, []);

  // spring the row to card i
  const centreOn = useCallback(
    (i, instant = false) => {
      const P = pos.current;
      const n = Math.max(0, Math.min(projects.length - 1, i));
      P.to = xFor(n);
      cancelAnimationFrame(P.raf);
      if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        P.x = P.to;
        P.v = 0;
        return draw(P.x);
      }
      let last = performance.now();
      const frame = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        P.v += (-SPRING.k * (P.x - P.to) - SPRING.c * P.v) * dt;
        P.x += P.v * dt;
        draw(P.x);
        if (Math.abs(P.v) < 2 && Math.abs(P.x - P.to) < 0.4) {
          P.x = P.to;
          P.v = 0;
          return draw(P.x);
        }
        P.raf = requestAnimationFrame(frame);
      };
      P.raf = requestAnimationFrame(frame);
    },
    [xFor, draw],
  );

  // Start on the second card, so there's a blurred neighbour on both sides.
  useLayoutEffect(() => {
    centreOn(1, true);
  }, [centreOn]);

  useEffect(() => {
    const onResize = () => centreOn(activeRef.current, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(pos.current.raf);
    };
  }, [centreOn]);

  // swiping: the row follows a sideways drag (up-and-down still scrolls the page)
  useEffect(() => {
    const el = view.current;
    const P = pos.current;
    let g = null; // the gesture in progress

    const down = (e) => {
      if (e.button !== 0) return;
      g = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        from: P.x,
        mode: null,
        t: e.timeStamp,
        lx: e.clientX,
        vx: 0,
      };
      dragged.current = false;
    };
    const move = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0;
      const dy = e.clientY - g.y0;
      if (!g.mode) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          g.mode = "drag";
          cancelAnimationFrame(P.raf);
          g.from = P.x;
          g.x0 = e.clientX;
          el.setPointerCapture(e.pointerId);
          el.classList.add("is-dragging");
        } else if (Math.abs(dy) > 8) g = null;
        return;
      }
      dragged.current = true;
      const lo = xFor(projects.length - 1);
      const hi = xFor(0);
      let x = g.from + (e.clientX - g.x0);
      // past either end it pulls back, like a rubber band
      if (x > hi) x = hi + (x - hi) * 0.35;
      if (x < lo) x = lo + (x - lo) * 0.35;
      const dt = Math.max(1, e.timeStamp - g.t);
      g.vx = 0.8 * ((e.clientX - g.lx) / dt) + 0.2 * g.vx;
      g.t = e.timeStamp;
      g.lx = e.clientX;
      P.x = x;
      draw(x);
    };
    const up = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const wasDrag = g.mode === "drag";
      const { vx } = g;
      g = null;
      el.classList.remove("is-dragging");
      if (!wasDrag) return;
      // a flick goes one card on; a slow drag settles on the nearest
      let i = activeRef.current;
      const here = xFor(i);
      if (vx < -0.35 && P.x <= here + 10) i += 1;
      else if (vx > 0.35 && P.x >= here - 10) i -= 1;
      P.v = vx * 1000 * 0.6;
      centreOn(i);
    };

    // a sideways trackpad swipe steps one card
    let wheelAt = 0;
    let acc = 0;
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      acc += e.deltaX;
      if (Math.abs(acc) > 40 && e.timeStamp - wheelAt > 500) {
        centreOn(activeRef.current + Math.sign(acc));
        wheelAt = e.timeStamp;
        acc = 0;
      }
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [xFor, draw, centreOn]);

  const step = (dir) => centreOn(activeRef.current + dir);

  return (
    <section className="work" id="work" aria-label="Selected work">
      <div className="row-head">
        <p className="label">Selected work</p>
        <div className="arrows">
          <button type="button" onClick={() => step(-1)} disabled={active === 0} aria-label="Previous project">
            ←
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={active === projects.length - 1}
            aria-label="Next project"
          >
            →
          </button>
        </div>
      </div>

      <div
        className="work__view"
        ref={view}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // the end of a swipe isn't a tap on the card
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
      >
        <ul className="work__track" ref={track}>
          {projects.map((p, i) => (
            <Card key={p.title} p={p} i={i} active={active} onPick={centreOn} />
          ))}
        </ul>
      </div>
    </section>
  );
}
