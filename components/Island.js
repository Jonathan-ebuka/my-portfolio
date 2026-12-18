"use client";

import { useEffect, useRef, useState } from "react";
import { availability, email, music } from "@/components/data";
import useLocalTime from "@/components/useLocalTime";

const playlistId = music.spotifyPlaylist.match(/playlist\/([A-Za-z0-9]+)/)?.[1];

// Spotify's embed API only loads once per page; this hands it out to whoever asks.
let spotifyApi;
function loadSpotify() {
  if (!spotifyApi) {
    spotifyApi = new Promise((resolve) => {
      window.onSpotifyIframeApiReady = resolve;
      const s = document.createElement("script");
      s.src = "https://open.spotify.com/embed/iframe-api/v1";
      s.async = true;
      document.body.appendChild(s);
    });
  }
  return spotifyApi;
}

// A small black pill in the header, like a phone's dynamic island. Tap it to
// open a card with the time, your availability and your playlist. The music
// keeps playing when the card is closed, and the bars move while it does.
export default function Island() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const player = useRef(null);
  const started = useRef(false);
  const t = useLocalTime();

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

  // Load the Spotify player the first time the card opens.
  useEffect(() => {
    if (!open || !playlistId || started.current) return;
    started.current = true;
    loadSpotify().then((IFrameAPI) => {
      IFrameAPI.createController(
        player.current,
        { uri: `spotify:playlist:${playlistId}`, width: "100%", height: 152, theme: "dark" },
        (controller) => controller.addListener("playback_update", (e) => setPlaying(!e.data.isPaused))
      );
    });
  }, [open]);

  // Without a playlist the bars always dance; with one, only while it plays.
  const dancing = !playlistId || playing;

  return (
    <div className={`island${open ? " is-open" : ""}${playing ? " is-playing" : ""}`} ref={ref}>
      <button
        type="button"
        className="island__pill"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={playlistId ? (playing ? "Now playing. Open the player" : "Open the music player") : "Availability"}
      >
        <span className="island__dot" aria-hidden="true" />
        <span className={`island__bars${dancing ? " is-dancing" : ""}`} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${(i * 0.13) % 0.9}s` }} />
          ))}
        </span>
      </button>

      {/* kept on the page while closed, so the music doesn't stop */}
      <div className="island__card" aria-hidden={!open} inert={!open}>
        <p className="island__greet">
          {t?.greeting ?? "Hello"}
          <span>{t?.short}</span>
        </p>
        <p className="island__status">
          <span className="island__dot" aria-hidden="true" />
          {availability}
        </p>

        {playlistId ? (
          <>
            <p className="island__music">{music.title}</p>
            <div className="island__player">
              <div ref={player} />
            </div>
          </>
        ) : (
          <a href={`mailto:${email}`} className="island__cta">
            Start a project
          </a>
        )}
      </div>
    </div>
  );
}
