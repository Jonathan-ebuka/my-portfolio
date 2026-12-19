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

// One tall card. It opens the live site, and while it's the one in focus it
// flips between the phone and desktop views, with dots and a play/pause ring.
function Card({ p, i, active, onPick }) {
  const isActive = i === active;
  const ref = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0); // restarts the ring's animation

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    io.observe(ref.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    return () => io.disconnect();
  }, []);

  // a card that slides out of focus goes back to its phone view
  useEffect(() => {
    if (!isActive) setSlide(0);
  }, [isActive]);

  const running = isActive && playing && visible;

  // The phone view is a screen recording. It plays from the start each time its
  // slide comes round, and the slideshow moves on when it ends.
  //
  // Started the way iPhone Safari is happiest with (and the way adenekan.me
  // does it): nothing loads until it's needed, the first play waits until the
  // page has settled, and if the phone says no it simply asks again the next
  // time anything happens (a scroll, a touch, the video becoming ready).
  // If it never starts, the slideshow carries on on its timer.
  const video = useRef(null);
  const [videoMs, setVideoMs] = useState(p.ms || SLIDE_MS);
  const [still, setStill] = useState(false); // the phone refused video: show the animated WebP
  const [rolling, setRolling] = useState(false); // the video is actually moving
  const [debug, setDebug] = useState(null);
  const lastRun = useRef("");
  const settled = useSettled();
  const onVideo = !!p.video && slide === 0;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    if (/[?&]debug/.test(location.search)) {
      const show = (ev) =>
        setDebug(`${ev?.type || "-"} rs${v.readyState} ns${v.networkState} ${v.paused ? "paused" : "moving"} t${v.currentTime.toFixed(1)} ${v.error ? "err" + v.error.code : ""} ${v.dataset.why || ""}`);
      const evs = ["loadstart", "loadedmetadata", "loadeddata", "canplay", "play", "playing", "pause", "waiting", "stalled", "suspend", "error", "ended"];
      evs.forEach((e) => v.addEventListener(e, show));
      show();
      return () => evs.forEach((e) => v.removeEventListener(e, show));
    }
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!running || slide !== 0) {
      v.pause();
      return;
    }
    if (!settled) return;
    const run = `${slide}-${tick}`;
    if (lastRun.current !== run) {
      if (v.readyState > 0 && v.currentTime > 0) v.currentTime = 0;
      lastRun.current = run;
    }
    const ask = () => {
      if (!v.paused && !v.ended) return;
      v.muted = true;
      const pr = v.play();
      if (pr)
        pr.then(() => (v.dataset.why = "")).catch((err) => {
          v.dataset.why = err?.name || "refused";
          if (err?.name === "NotAllowedError" && p.anim) setStill(true);
          setDebug((d) => (d === null ? null : `${d} · ${v.dataset.why}`));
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
    const on = ["touchstart", "touchend", "click", "scroll"];
    on.forEach((e) => window.addEventListener(e, again, opts));
    v.addEventListener("canplay", ask);
    v.addEventListener("loadeddata", ask);
    return () => {
      on.forEach((e) => window.removeEventListener(e, again, opts));
      v.removeEventListener("canplay", ask);
      v.removeEventListener("loadeddata", ask);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, slide, tick, settled]);

  // if the video still hasn't moved a couple of seconds after it was asked to,
  // the phone is holding it back: switch to the animated WebP
  useEffect(() => {
    if (!running || !onVideo || !settled || rolling || still || !p.anim) return;
    // ready to play but still paused (or refused) means the phone said no; if it
    // is just slow to download, give it longer before giving up
    const check = (late) => {
      const v = video.current;
      if (!v || !v.paused) return;
      if (late || v.readyState >= 3 || v.dataset.why) setStill(true);
      else id2 = setTimeout(() => check(true), 4000);
    };
    let id2;
    const id = setTimeout(() => check(false), 2500);
    return () => {
      clearTimeout(id);
      clearTimeout(id2);
    };
  }, [running, onVideo, settled, rolling, still, p.anim]);

  // the timer runs unless the video is visibly playing (then its end moves on)
  useEffect(() => {
    if (!running || (onVideo && rolling && !still)) return;
    const id = setTimeout(() => {
      setSlide((s) => (s + 1) % SLIDES);
      setTick((t) => t + 1);
    }, onVideo ? (still ? videoMs : videoMs + 1500) : SLIDE_MS);
    return () => clearTimeout(id);
  }, [running, slide, tick, onVideo, rolling, still, videoMs]);

  const ended = () => {
    setRolling(false);
    if (!running || slide !== 0) return;
    setSlide(1);
    setTick((t) => t + 1);
  };

  const go = (n) => {
    setSlide(n);
    setTick((t) => t + 1);
  };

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
          {p.video ? (
            still ? (
              <img
                key={`anim-${tick}`}
                src={p.anim}
                alt=""
                className={`work-card__img work-card__img--tall${slide === 0 ? " is-on" : ""}`}
                draggable={false}
              />
            ) : (
            <video
              ref={video}
              poster={p.poster}
              className={`work-card__img work-card__img--tall${slide === 0 ? " is-on" : ""}`}
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              aria-hidden="true"
              onLoadedMetadata={(e) => setVideoMs(Math.round(e.currentTarget.duration * 1000) || SLIDE_MS)}
              onPlaying={() => setRolling(true)}
              onPause={() => setRolling(false)}
              onEnded={ended}
            >
              <source src={p.video} type="video/mp4" />
            </video>
            )
          ) : (
            <Image
              src={p.mobile}
              alt=""
              className={`work-card__img work-card__img--tall${slide === 0 ? " is-on" : ""}`}
              sizes="(max-width: 1023px) 80vw, 360px"
            />
          )}
          <Image
            src={p.image}
            alt=""
            className={`work-card__img work-card__img--wide${slide === 1 ? " is-on" : ""}`}
            sizes="(max-width: 1023px) 80vw, 360px"
          />
        </a>

        {debug !== null && isActive && <p className="work-card__debug">{still ? "animated WebP (video refused) " : ""}{debug}</p>}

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
              <circle
                cx="12"
                cy="12"
                r="10.5"
                key={`${slide}-${tick}`}
                style={{ animationDuration: `${onVideo ? (still || rolling ? videoMs : videoMs + 1500) : SLIDE_MS}ms` }}
              />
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
