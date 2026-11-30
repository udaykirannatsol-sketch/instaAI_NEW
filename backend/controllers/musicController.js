const cache = new Map();
const cacheTtlMs = 5 * 60 * 1000;

const getCachedJson = async (url) => {
  const cached = cache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Music catalog returned ${response.status}`);
  const data = await response.json();
  cache.set(url, { data, expiresAt: Date.now() + cacheTtlMs });
  return data;
};

const storefront = (value) => {
  const country = String(value || "in").toLowerCase();
  return /^[a-z]{2}$/.test(country) ? country : "in";
};

const getMusic = async (req, res) => {
  const country = storefront(req.query.country);
  const term = String(req.query.term || "").trim().slice(0, 100);
  const mode = req.query.mode === "new" ? "new" : "top";

  try {
    const albumId = String(req.query.albumId || "");
    if (/^\d+$/.test(albumId)) {
      const url = new URL("https://itunes.apple.com/lookup");
      url.search = new URLSearchParams({ id: albumId, entity: "song", country });
      const data = await getCachedJson(url.toString());
      const songs = (data.results || []).filter((item) => item.trackId && item.trackName).map((item) => ({
        id: String(item.trackId),
        name: item.trackName,
        artist: item.artistName,
        artwork: item.artworkUrl100 || "",
        storeUrl: item.trackViewUrl || "",
        kind: "song",
      }));
      return res.json({ success: true, items: songs });
    }

    if (term) {
      const url = new URL("https://itunes.apple.com/search");
      url.search = new URLSearchParams({ term, entity: "song", country, limit: "25" });
      const data = await getCachedJson(url.toString());
      const songs = (data.results || []).filter((item) => item.trackId && item.trackName).map((item) => ({
        id: String(item.trackId),
        name: item.trackName,
        artist: item.artistName,
        artwork: item.artworkUrl100 || "",
        storeUrl: item.trackViewUrl || "",
        kind: "song",
      }));
      return res.json({ success: true, items: songs });
    }

    const feedType = mode === "new" ? "new-releases/25/albums" : "most-played/50/songs";
    const data = await getCachedJson(`https://rss.applemarketingtools.com/api/v2/${country}/music/${feedType}.json`);
    const items = (data.feed?.results || []).map((item) => ({
      id: String(item.id),
      name: item.name,
      artist: item.artistName,
      artwork: item.artworkUrl100 || "",
      storeUrl: item.url || "",
      kind: mode === "new" ? "album" : "song",
    }));
    res.json({ success: true, items });
  } catch (error) {
    res.status(502).json({ message: "Music catalog is temporarily unavailable" });
  }
};

module.exports = { getMusic };
