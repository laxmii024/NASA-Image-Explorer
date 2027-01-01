import { searchImages, getFullImageUrl } from "./api.js";
import { initMap, refreshMap } from "./map.js";

// ---------- Elements ----------
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const yearSelect = document.getElementById("year-select");
const centerSelect = document.getElementById("center-select");
const results = document.getElementById("results");
const statusEl = document.getElementById("status");
const loadMoreBtn = document.getElementById("load-more");

const modal = document.getElementById("modal");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
const modalMeta = document.getElementById("modal-meta");
const modalDesc = document.getElementById("modal-desc");
const modalOpen = document.getElementById("modal-open");
const modalLoading = document.getElementById("modal-loading");
const modalClose = document.getElementById("modal-close");

const tabImages = document.getElementById("tab-images");
const tabMap = document.getElementById("tab-map");
const imagesView = document.getElementById("images-view");
const mapView = document.getElementById("map-view");

// ---------- State ----------
let currentPage = 1;
let currentParams = null;
let searchController = null;
let modalController = null;
let lastFocused = null;
let mapStarted = false;
const itemsById = new Map();

// ---------- Helpers ----------
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Descriptions can contain HTML, so turn them into plain text safely
function htmlToText(html) {
  if (!html) return "";
  return new DOMParser().parseFromString(html, "text/html").body.textContent.trim();
}

function formatDate(iso) {
  if (!iso) return "Unknown date";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function showMessage(text) {
  const p = document.createElement("p");
  p.className = "message";
  p.textContent = text;
  results.replaceChildren(p);
}

function showSkeletons(count = 12) {
  const skeletons = [];
  for (let i = 0; i < count; i++) {
    const div = document.createElement("div");
    div.className = "skeleton";
    skeletons.push(div);
  }
  results.replaceChildren(...skeletons);
}

// ---------- Year dropdown ----------
const currentYear = new Date().getFullYear();
for (let year = currentYear; year >= 1920; year--) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearSelect.append(option);
}

// ---------- Rendering ----------
function createCard(item) {
  const data = item.data[0];
  const thumb = item.links?.[0]?.href;

  const card = document.createElement("div");
  card.className = "card";
  card.dataset.id = data.nasa_id;
  card.tabIndex = 0;
  card.setAttribute("role", "button");

  const img = document.createElement("img");
  img.loading = "lazy";
  img.src = thumb || "";
  img.alt = data.title || "NASA image";

  const title = document.createElement("h3");
  title.textContent = data.title || "Untitled";

  const sub = document.createElement("div");
  sub.className = "sub";
  const year = data.date_created ? data.date_created.slice(0, 4) : "";
  sub.textContent = [data.center, year].filter(Boolean).join(" · ");

  card.append(img, title, sub);
  return card;
}

// append = false: new search (replace grid). append = true: Load more.
async function fetchAndRender(page, append) {
  // Cancel any request still in flight (fixes stale-response race conditions)
  if (searchController) searchController.abort();
  searchController = new AbortController();
  const { signal } = searchController;

  currentParams.set("page", page);

  if (append) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";
  } else {
    loadMoreBtn.hidden = true;
    statusEl.textContent = "";
    itemsById.clear();
    showSkeletons();
  }

  try {
    const { items, total } = await searchImages(currentParams, signal);

    if (!append) results.replaceChildren();

    if (items.length === 0 && !append) {
      showMessage(`No images found for "${currentParams.get("q")}". Try different filters.`);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of items) {
      itemsById.set(item.data[0].nasa_id, item);
      fragment.append(createCard(item));
    }
    results.append(fragment);

    currentPage = page;

    const shown = results.querySelectorAll(".card").length;
    statusEl.textContent = `Showing ${shown.toLocaleString()} of ${total.toLocaleString()} results`;
    loadMoreBtn.hidden = shown >= total || items.length === 0;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = "Load more";
  } catch (error) {
    if (error.name === "AbortError") return; // replaced by a newer request
    console.error(error);
    if (append) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Failed. Click to retry";
    } else {
      showMessage("Something went wrong. Please check your connection and try again.");
    }
  }
}

// ---------- Search + URL state ----------
function buildParams() {
  const params = new URLSearchParams({ q: input.value.trim(), media_type: "image" });
  if (yearSelect.value) {
    params.set("year_start", yearSelect.value);
    params.set("year_end", yearSelect.value);
  }
  if (centerSelect.value) {
    params.set("center", centerSelect.value);
  }
  return params;
}

function updateUrl() {
  const url = new URLSearchParams();
  if (input.value.trim()) url.set("q", input.value.trim());
  if (yearSelect.value) url.set("year", yearSelect.value);
  if (centerSelect.value) url.set("center", centerSelect.value);
  const query = url.toString();
  history.pushState(null, "", query ? `?${query}` : location.pathname);
}

function runSearch({ pushUrl = true } = {}) {
  if (!input.value.trim()) return;
  currentParams = buildParams();
  if (pushUrl) updateUrl();
  fetchAndRender(1, false);
}

function loadStateFromUrl() {
  const url = new URLSearchParams(location.search);
  input.value = url.get("q") || "";
  yearSelect.value = url.get("year") || "";
  centerSelect.value = url.get("center") || "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runSearch();
});

// Live search while typing (debounced), and re-search when a filter changes
input.addEventListener("input", debounce(() => runSearch(), 600));
yearSelect.addEventListener("change", () => runSearch());
centerSelect.addEventListener("change", () => runSearch());

loadMoreBtn.addEventListener("click", () => fetchAndRender(currentPage + 1, true));

// Back/forward buttons
window.addEventListener("popstate", () => {
  loadStateFromUrl();
  if (input.value.trim()) {
    runSearch({ pushUrl: false });
  } else {
    results.replaceChildren();
    statusEl.textContent = "";
    loadMoreBtn.hidden = true;
  }
});

// ---------- Modal ----------
async function openModal(card) {
  const item = itemsById.get(card.dataset.id);
  if (!item) return;

  const data = item.data[0];
  const thumb = item.links?.[0]?.href || "";

  lastFocused = card;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modalClose.focus();

  // Show what we already have immediately
  modalImg.src = thumb;
  modalImg.alt = data.title || "NASA image";
  modalTitle.textContent = data.title || "Untitled";
  modalMeta.textContent = [
    formatDate(data.date_created),
    data.center || "Unknown centre",
    data.keywords?.length ? `Keywords: ${data.keywords.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  modalDesc.textContent = htmlToText(data.description_508 || data.description) || "No description available.";
  modalOpen.hidden = true;
  modalLoading.textContent = "Loading full image...";

  // Cancel the previous modal request if the user clicked another card fast
  if (modalController) modalController.abort();
  modalController = new AbortController();
  const { signal } = modalController;

  try {
    const fullUrl = await getFullImageUrl(item.href, thumb, signal);

    // Preload so the swap happens only when the big image is ready
    const preload = new Image();
    preload.src = fullUrl;
    await preload.decode();

    if (signal.aborted) return;
    modalImg.src = fullUrl;
    modalOpen.href = fullUrl;
    modalOpen.hidden = false;
    modalLoading.textContent = "";
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error(error);
    modalLoading.textContent = "Couldn't load the full-size image. Showing the preview.";
  }
}

function closeModal() {
  if (modalController) modalController.abort();
  modal.hidden = true;
  modalImg.src = "";
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

// One listener for all cards (event delegation), works for Load more cards too
results.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (card) openModal(card);
});

results.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest(".card");
  if (card) {
    event.preventDefault();
    openModal(card);
  }
});

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal(); // click on the dark backdrop only
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) closeModal();
});

// ---------- Tabs ----------
function showTab(name) {
  const isMap = name === "map";
  imagesView.hidden = isMap;
  mapView.hidden = !isMap;
  tabImages.setAttribute("aria-selected", String(!isMap));
  tabMap.setAttribute("aria-selected", String(isMap));

  if (isMap) {
    if (!mapStarted) {
      initMap(); // create the map lazily, the first time it is visible
      mapStarted = true;
    }
    refreshMap();
  }
}

tabImages.addEventListener("click", () => showTab("images"));
tabMap.addEventListener("click", () => showTab("map"));

// ---------- Start ----------
loadStateFromUrl();
if (input.value.trim()) runSearch({ pushUrl: false });