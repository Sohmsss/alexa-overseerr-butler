// Thin wrapper around the Overseerr REST API.
// Docs: https://api-docs.overseerr.dev

const STATUS = {
  1: "unknown",
  2: "pending",
  3: "processing",
  4: "partially available",
  5: "available",
};

async function overseerrFetch(path, options = {}) {
  const base = process.env.OVERSEERR_URL.replace(/\/$/, "");
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "X-Api-Key": process.env.OVERSEERR_API_KEY,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`Overseerr ${path} -> ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export async function searchMovies(query) {
  const data = await overseerrFetch(`/api/v1/search?query=${encodeURIComponent(query)}`);

  return data.results
    .filter((r) => r.mediaType === "movie")
    .slice(0, 5)
    .map((r) => ({
      tmdbId: r.id,
      title: r.title,
      year: r.releaseDate?.slice(0, 4),
      status: STATUS[r.mediaInfo?.status] ?? "not requested",
    }));
}

export async function requestMovie(tmdbId) {
  const data = await overseerrFetch("/api/v1/request", {
    method: "POST",
    body: JSON.stringify({ mediaType: "movie", mediaId: tmdbId }),
  });
  return { requested: true, id: data.id };
}
