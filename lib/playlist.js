import snapshot from "@/lib/playlist-snapshot.json";

// Reads your YouTube Music playlist (no sign-in, no API key) and gives each song
// a 30-second preview from Apple's public iTunes search, since YouTube Music
// songs can't be played outside YouTube Music. It refreshes once a day; if
// either service can't be reached, the copy in playlist-snapshot.json is used.

const DAY = 60 * 60 * 24;

const listId = (url) => url.match(/[?&]list=([\w-]+)/)?.[1];

// the same request YouTube Music's own web app makes to show a playlist
async function readPlaylist(id) {
  const res = await fetch("https://youtubei.googleapis.com/youtubei/v1/browse?prettyPrint=false", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0" },
    body: JSON.stringify({
      context: { client: { clientName: "WEB_REMIX", clientVersion: "1.20241127.01.00", hl: "en" } },
      browseId: `VL${id}`,
    }),
    next: { revalidate: DAY },
  });
  if (!res.ok) throw new Error(`YouTube Music ${res.status}`);
  const data = await res.json();

  const rows = [];
  let name = null;
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (!name && o.musicResponsiveHeaderRenderer) name = o.musicResponsiveHeaderRenderer.title?.runs?.[0]?.text;
    const r = o.musicResponsiveListItemRenderer;
    if (r) {
      const [title, artist, album] = r.flexColumns.map((c) =>
        (c.musicResponsiveListItemFlexColumnRenderer.text.runs ?? []).map((x) => x.text).join("")
      );
      const thumbs = r.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails ?? [];
      const thumb = thumbs.at(-1)?.url?.replace(/=w\d+-h\d+/, "=w544-h544");
      rows.push({ id: r.playlistItemData?.videoId, title, artist, album, thumb });
      return;
    }
    Object.values(o).forEach(walk);
  })(data);
  return { name: name ?? data.header?.musicDetailHeaderRenderer?.title?.runs?.[0]?.text, rows };
}

const plain = (s = "") =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\(.*?\)|\[.*?\]|feat\..*$/g, "")
    .replace(/[^a-z0-9]/g, "");

// finds the same song on iTunes: same title and artist, the same album if it
// can. Some songs are only in one country's store, so it tries the US, then the UK.
async function findPreview(song) {
  for (const country of ["us", "gb"]) {
    const hit = await searchStore(song, country);
    if (hit) return hit;
  }
  return null;
}

async function searchStore({ title, artist, album }, country) {
  const q = encodeURIComponent(`${artist} ${title}`);
  const ask = () =>
    fetch(`https://itunes.apple.com/search?country=${country}&term=${q}&entity=song&limit=50`, {
      next: { revalidate: DAY },
    });
  let res = await ask();
  // iTunes turns away quick bursts; wait a moment and ask once more
  if (res.status === 403 || res.status === 429) {
    await new Promise((r) => setTimeout(r, 2500));
    res = await ask();
  }
  if (!res.ok) return null;
  const { results = [] } = await res.json();
  const t = plain(title);
  const a = plain(artist.split(/,|&| x /i)[0]);
  const same = results.filter(
    (r) => r.previewUrl && plain(r.trackName) === t && plain(r.artistName).includes(a)
  );
  const hit = same.find((r) => plain(r.collectionName).startsWith(plain(album))) ?? same[0];
  if (!hit) return null;
  return {
    preview: hit.previewUrl,
    cover: hit.artworkUrl100?.replace("100x100bb", "600x600bb"),
  };
}

export async function fetchPlaylist(url) {
  const { name, rows } = await readPlaylist(listId(url));
  // one at a time, so iTunes doesn't see a burst
  const tracks = [];
  for (const row of rows) {
    const found = await findPreview(row).catch(() => null);
    if (found)
      tracks.push({
        id: row.id,
        title: row.title,
        artist: row.artist,
        preview: found.preview,
        cover: found.cover ?? row.thumb ?? null,
        color: "rgb(90, 20, 24)",
      });
  }
  return { name, url, tracks };
}

export async function getPlaylist(url) {
  if (!url) return null;
  try {
    const playlist = await fetchPlaylist(url);
    if (playlist.tracks.length) return playlist;
  } catch {}
  return snapshot.url === url ? snapshot : null;
}
