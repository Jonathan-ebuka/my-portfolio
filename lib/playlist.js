import snapshot from "@/lib/playlist-snapshot.json";

// Reads your playlist from Spotify's public embed page (no sign-in, no API key)
// and keeps the parts the island's player needs: title, artist, cover, colour
// and the 30-second preview clip. It refreshes once a day; if Spotify can't be
// reached, the copy saved in playlist-snapshot.json is used instead.

const DAY = 60 * 60 * 24;

async function embedData(path) {
  const res = await fetch(`https://open.spotify.com/embed/${path}`, {
    headers: { "user-agent": "Mozilla/5.0" },
    next: { revalidate: DAY },
  });
  if (!res.ok) throw new Error(`Spotify ${res.status}`);
  const html = await res.text();
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  return JSON.parse(json).props.pageProps.state.data.entity;
}

const rgb = (c) => (c ? `rgb(${c.red}, ${c.green}, ${c.blue})` : "rgb(90, 20, 24)");

export async function fetchPlaylist(url) {
  const id = url.match(/playlist\/([A-Za-z0-9]+)/)?.[1];
  const list = await embedData(`playlist/${id}`);
  const tracks = await Promise.all(
    list.trackList
      .filter((t) => t.isPlayable && t.audioPreview?.url)
      .map(async (t) => {
        const trackId = t.uri.split(":").pop();
        const info = await embedData(`track/${trackId}`).catch(() => null);
        const images = info?.visualIdentity?.image ?? [];
        return {
          id: trackId,
          title: t.title,
          artist: t.subtitle,
          preview: t.audioPreview.url,
          cover: (images.find((i) => i.maxWidth === 300) ?? images[0])?.url ?? null,
          color: rgb(info?.visualIdentity?.backgroundBase),
        };
      })
  );
  return { name: list.name, url, tracks };
}

export async function getPlaylist(url) {
  if (!url) return null;
  try {
    const playlist = await fetchPlaylist(url);
    if (playlist.tracks.length) return playlist;
  } catch {}
  return snapshot.url === url ? snapshot : null;
}
