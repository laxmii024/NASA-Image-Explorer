const BASE = "https://images-api.nasa.gov";

const searchCache = new Map();
const manifestCache = new Map();

const toHttps = (url) => url.replace(/^http:/, "https:");

// Search the NASA Image Library. Results are cached by query string.
export async function searchImages(params, signal) {
  const key = params.toString();
  if (searchCache.has(key)) return searchCache.get(key);

  const response = await fetch(`${BASE}/search?${key}`, { signal });
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }

  const data = await response.json();
  const result = {
    items: data.collection.items,
    total: data.collection.metadata.total_hits,
  };
  searchCache.set(key, result);
  return result;
}

// Fetch an item's asset manifest and pick the best displayable image URL.
export async function getFullImageUrl(manifestUrl, fallbackUrl, signal) {
  const url = toHttps(manifestUrl);
  if (manifestCache.has(url)) return manifestCache.get(url);

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }

  const files = await response.json();

  // Browsers can't show .tif, so keep only jpg/png
  const images = files
    .filter((file) => /\.(jpe?g|png)$/i.test(file))
    .map(toHttps);

  const best =
    images.find((f) => f.includes("~large")) ||
    images.find((f) => f.includes("~orig")) ||
    images.find((f) => f.includes("~medium")) ||
    images[0] ||
    fallbackUrl;

  manifestCache.set(url, best);
  return best;
}