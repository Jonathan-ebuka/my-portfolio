"use client";

import { useEffect, useRef, useState } from "react";
import { email, music } from "@/components/data";
import useLiquidMorph from "@/components/useLiquidMorph";
import useMusicVibe from "@/components/useMusicVibe";

const time = (s) => {
  const t = Math.max(0, Math.round(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

const Icon = {
  play: <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />,
  pause: (
    <g fill="currentColor">
      <rect x="6.5" y="4.5" width="4" height="15" rx="1.2" />
      <rect x="13.5" y="4.5" width="4" height="15" rx="1.2" />
    </g>
  ),
  prev: (
    <g fill="currentColor">
      <rect x="4.5" y="5" width="2.6" height="14" rx="1" />
      <path d="M19.5 5.9v12.2a1 1 0 0 1-1.55.83L9 12.83a1 1 0 0 1 0-1.66l8.95-6.1a1 1 0 0 1 1.55.83Z" />
    </g>
  ),
  next: (
    <g fill="currentColor">
      <rect x="16.9" y="5" width="2.6" height="14" rx="1" />
      <path d="M4.5 5.9v12.2a1 1 0 0 0 1.55.83L15 12.83a1 1 0 0 0 0-1.66L6.05 5.07A1 1 0 0 0 4.5 5.9Z" />
    </g>
  ),
  shuffle: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8c1.1 1.6 2.3 2.6 4.3 2.6H21" />
      <path d="M3 17h3.5c1.4 0 2.4-.5 3.3-1.4M14.2 8.4c.9-.9 1.9-1.4 3.3-1.4H21" />
      <path d="m18 4 3 3-3 3M18 14l3 3-3 3" />
    </g>
  ),
  repeat: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h8a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-5" />
      <path d="M13.5 14.5 11 17l2.5 2.5" />
      <path d="M8 17H8a4 4 0 0 1-4-4v-3a4 4 0 0 1 4-4" />
    </g>
  ),
  add: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 7.5v9M7.5 12h9" />
    </g>
  ),
};

const Svg = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    {Icon[name]}
  </svg>
);

// A black pill in the header, like a phone's dynamic island. Tap it and it
// opens into a music player for your daily playlist: cover, title, a progress
// bar and the usual controls. Visitors hear each song's 30-second preview,
// with no sign-in; the + opens the full playlist in Spotify.
export default function Island({ playlist }) {
  const tracks = playlist?.tracks ?? [];
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [pos, setPos] = useState(0);
  const [len, setLen] = useState(30);
  const ref = useRef(null);
  const audio = useRef(null);
  const bar = useRef(null);
  const stepRef = useRef(null);
  const track = tracks[index];

  // the liquid morph between the pill and the player (see useLiquidMorph.js)
  const [stage, setStage] = useState(0);
  const pillRef = useRef(null);
  const box = useRef(null);
  const shape = useRef(null);
  const shadow = useRef(null);
  const rim = useRef(null);
  const body = useRef(null);
  const flood = useRef(null);
  useLiquidMorph({
    open,
    box,
    pill: pillRef,
    shape,
    shadow,
    rim,
    body,
    flood,
    onStage: setStage,
  });

  // the colours that move with the music (see useMusicVibe.js)
  const fluid = useRef(null);
  const wanted = useRef(false); // whether the visitor asked for sound
  const vibe = useMusicVibe({ audio, playing, cover: track?.cover, box, fluid });

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  // While the player is open, the page behind it is frosted over (see .island-open in globals.css).
  useEffect(() => {
    document.documentElement.classList.toggle("island-open", open);
    return () => document.documentElement.classList.remove("island-open");
  }, [open]);

  // Lock-screen and headphone controls, where the browser supports them.
  useEffect(() => {
    if (!track || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: playlist.name,
      artwork: track.cover ? [{ src: track.cover, sizes: "300x300", type: "image/jpeg" }] : [],
    });
    const ms = navigator.mediaSession;
    const set = (action, fn) => {
      try {
        ms.setActionHandler(action, fn);
      } catch {}
    };
    set("previoustrack", () => stepRef.current?.(-1));
    set("nexttrack", () => stepRef.current?.(1));
    set("play", () => audio.current?.play().catch(() => {}));
    set("pause", () => audio.current?.pause());
    set("seekto", (e) => {
      if (audio.current && e.seekTime != null) audio.current.currentTime = e.seekTime;
    });
    ms.playbackState = playing ? "playing" : "paused";
  });

  if (!tracks.length) return <Pill open={open} setOpen={setOpen} dancing fallback />;

  const go = (i, autoplay = playing) => {
    const a = audio.current;
    setIndex(i);
    setPos(0);
    a.src = tracks[i].preview;
    if (autoplay) {
      wanted.current = true;
      vibe.wake();
      a.play().catch(() => setPlaying(false));
    }
  };

  const step = (dir, autoplay = playing) => {
    if (dir < 0 && audio.current.currentTime > 3) {
      audio.current.currentTime = 0;
      return;
    }
    if (shuffle && tracks.length > 1) {
      let i = index;
      while (i === index) i = Math.floor(Math.random() * tracks.length);
      return go(i, autoplay);
    }
    go((index + dir + tracks.length) % tracks.length, autoplay);
  };

  const toggle = () => {
    const a = audio.current;
    if (!a.src) a.src = track.preview;
    if (a.paused) {
      wanted.current = true;
      vibe.wake();
      a.play().catch(() => setPlaying(false));
    } else {
      wanted.current = false;
      a.pause();
    }
  };

  const seek = (e) => {
    const r = bar.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (audio.current.src) audio.current.currentTime = x * len;
    setPos(x * len);
  };

  // when a song ends the next one starts by itself, round the playlist and back
  // to the top, so the music keeps going; with repeat on, the same song again
  const ended = () => {
    if (repeat) return go(index, true);
    if (shuffle && tracks.length > 1) {
      let i = index;
      while (i === index) i = Math.floor(Math.random() * tracks.length);
      return go(i, true);
    }
    go((index + 1) % tracks.length, true);
  };

  stepRef.current = step;

  const progress = len ? (pos / len) * 100 : 0;

  return (
    <div className={`island${open ? " is-open" : ""}${playing ? " is-playing" : ""}`} ref={ref}>
      <Pill open={open} setOpen={setOpen} dancing={playing} cover={track.cover} pillRef={pillRef} />

      <audio
        ref={audio}
        preload="none"
        crossOrigin="anonymous"
        onPlay={() => setPlaying(true)}
        onPlaying={vibe.plugIn}
        onError={(e) => {
          // no CORS on the preview: reload it plainly and keep playing
          const a = e.currentTarget;
          if (a.src && vibe.refused()) {
            a.src = a.src;
            if (wanted.current) a.play().catch(() => setPlaying(false));
          }
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          setPos(a.currentTime);
          // keeps the lock screen's progress bar in step
          if (a.duration && navigator.mediaSession?.setPositionState)
            try {
              navigator.mediaSession.setPositionState({ duration: a.duration, position: a.currentTime });
            } catch {}
        }}
        onLoadedMetadata={(e) => setLen(e.currentTarget.duration || 30)}
        onEnded={ended}
      />

      {/* kept on the page while closed, so the music doesn't stop */}
      <div
        className="player"
        ref={box}
        data-morph="closed"
        data-playing={playing || undefined}
        style={{ "--tint": track.color }}
        aria-hidden={!open}
        inert={!open}
        role="region"
        aria-label={music.title}
      >
        {/* the shadow, the glass and a flood of colour, all cut to the morphing outline */}
        <div className="player__shadow" aria-hidden="true">
          <span ref={shadow} />
        </div>
        <div className="player__shape" ref={shape} aria-hidden="true">
          <span className="player__fluid" ref={fluid}>
            <i />
            <i />
            <i />
          </span>
          <span className="player__flood" ref={flood} />
        </div>
        {/* a hairline of light along the same outline, brightest at the top */}
        <svg className="player__rim" aria-hidden="true">
          <defs>
            <linearGradient id="player-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path ref={rim} fill="none" stroke="url(#player-rim)" strokeWidth="1.2" />
        </svg>

        <div className="player__body" ref={body} data-stage={stage}>
          <p className="player__label" data-reveal="3">
            {music.title}
          </p>

          <div className="player__top" data-reveal="2">
            {track.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="player__cover" src={track.cover} alt="" width="46" height="46" />
            ) : (
              <span className="player__cover" />
            )}
            <div className="player__meta">
              <p className="player__title">{track.title}</p>
              <p className="player__artist">{track.artist}</p>
            </div>
            <a
              className="player__icon player__add"
              href={playlist.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the full playlist in Spotify"
            >
              <Svg name="add" size={26} />
            </a>
          </div>

          <div
            className="player__bar"
            data-reveal="4"
            ref={bar}
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(len)}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`${time(pos)} of ${time(len)}`}
            style={{ "--p": `${progress}%` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              seek(e);
            }}
            onPointerMove={(e) => e.buttons && seek(e)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 5 : e.key === "ArrowLeft" ? -5 : 0;
              if (d && audio.current.src) audio.current.currentTime = Math.min(len, Math.max(0, pos + d));
            }}
          >
            <span className="player__fill" />
            <span className="player__knob" />
          </div>
          <div className="player__times" data-reveal="3">
            <span>{time(pos)}</span>
            <span>-{time(len - pos)}</span>
          </div>

          <div className="player__controls" data-reveal="4">
            <button
              type="button"
              className={`player__icon player__toggle${shuffle ? " is-on" : ""}`}
              onClick={() => setShuffle((s) => !s)}
              aria-pressed={shuffle}
              aria-label="Shuffle"
            >
              <Svg name="shuffle" size={20} />
            </button>
            <button type="button" className="player__icon" onClick={() => step(-1)} aria-label="Previous song">
              <Svg name="prev" size={24} />
            </button>
            <button type="button" className="player__play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <Svg name={playing ? "pause" : "play"} size={24} />
            </button>
            <button type="button" className="player__icon" onClick={() => step(1)} aria-label="Next song">
              <Svg name="next" size={24} />
            </button>
            <button
              type="button"
              className={`player__icon player__toggle${repeat ? " is-on" : ""}`}
              onClick={() => setRepeat((r) => !r)}
              aria-pressed={repeat}
              aria-label="Repeat this song"
            >
              <Svg name="repeat" size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pill({ open, setOpen, dancing, cover, fallback, pillRef }) {
  const pill = (
    <button
      ref={pillRef}
      type="button"
      className="island__pill"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      aria-label={fallback ? "Start a project" : dancing ? "Now playing. Open the player" : music.title}
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="island__thumb" src={cover} alt="" width="20" height="20" />
      ) : (
        <span className="island__dot" aria-hidden="true" />
      )}
      <span className={`island__bars${dancing ? " is-dancing" : ""}`} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${(i * 0.13) % 0.9}s` }} />
        ))}
      </span>
    </button>
  );
  if (!fallback) return pill;
  return (
    <div className={`island${open ? " is-open" : ""}`}>
      {pill}
      <div className="cta-card" aria-hidden={!open} inert={!open}>
        <a href={`mailto:${email}`} className="island__cta">
          Start a project
        </a>
      </div>
    </div>
  );
}
