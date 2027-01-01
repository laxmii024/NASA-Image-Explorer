# NASA Image Explorer

A single-page web app for searching NASA's image archive and exploring satellite imagery of Earth for any date. It is built with vanilla JavaScript and has no backend and no API keys.

**Live demo:** https://YOUR-USERNAME.github.io/NASA-Image-Explorer/

![Screenshot of the image search](screenshots/search.png)
![Screenshot of the Earth map](screenshots/map.png)

## Features

### Image search (NASA Image and Video Library API)
- Keyword search across NASA's image archive
- Filter by **year** and by **NASA centre** (JPL, Goddard, Johnson, Kennedy and others)
- **Load more** pagination that appends results and shows "Showing X of Y results"
- **Detail modal** with the full-resolution image, title, date, centre, keywords and description
- Loading skeletons, empty-state messages and friendly error messages
- **Debounced live search** while typing, and automatic re-search when a filter changes
- **Shareable URLs** such as `?q=mars&year=2020&center=JPL`, with back/forward button support

### Earth map (NASA GIBS)
- Interactive Leaflet map showing real satellite imagery
- **Date picker** plus previous/next day buttons
- **Layer switcher**: Terra, Aqua and VIIRS true colour, and night lights
- One-click presets for notable events (Hurricane Ian, Maui fires, Amazon fires)
- The date picker limits dates to the range each layer supports, and defaults to yesterday because GIBS processes imagery with a delay

### Engineering details
- **Request cancellation** with `AbortController`, so a slow old response can never overwrite newer results
- **In-memory caching** of search results and image manifests to avoid repeat requests
- **Event delegation**: one click listener on the results grid handles every card, including ones added later
- **Safe rendering**: descriptions are converted to plain text and inserted with `textContent`, never raw `innerHTML`
- **Accessibility**: keyboard-operable cards, Esc to close the modal, focus moved into the modal and restored on close, `aria-live` status updates
- **ES modules** split by responsibility: `api.js` for data, `map.js` for the map, `main.js` for UI and state
- Responsive, dark-themed layout

## Tech stack

HTML, CSS, JavaScript (ES modules, `fetch`), [Leaflet](https://leafletjs.com/), [NASA Image and Video Library API](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf), [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) (WMTS tiles)

## Project structure

```
NASA-Image-Explorer/
├── index.html
├── css/style.css
├── js/
│   ├── main.js    UI, state, modal, tabs, URL state
│   ├── api.js     NASA Images fetch calls and caching
│   └── map.js     Leaflet and GIBS logic
└── README.md
```

## Run locally

ES modules do not work from `file://`, so serve the folder over HTTP:

```bash
git clone https://github.com/YOUR-USERNAME/NASA-Image-Explorer.git
cd NASA-Image-Explorer
python -m http.server 8000
```

Then open http://localhost:8000. The VS Code Live Server extension works too.

## How it works

**Image search.** The app calls `images-api.nasa.gov/search` with parameters built by `URLSearchParams`. Each result includes a thumbnail and a link to an *asset manifest*, a JSON list of every file for that image. When a card is clicked, a second request fetches the manifest and picks the best browser-displayable file (`~large`, then `~orig`, and so on), skipping `.tif` files. The thumbnail shows immediately and is swapped for the full image once it has decoded.

**Earth map.** GIBS serves pre-rendered map tiles. The app builds a Leaflet tile layer whose URL contains the chosen layer and date, using the `{z}/{y}/{x}` order that WMTS requires. Changing the date or layer replaces the tile layer.

## What I learned

**JavaScript and the browser**
- How `async`/`await` and Promises work, and why `fetch` only rejects on network failure, so `response.ok` must be checked separately
- Working with two very different API shapes: JSON metadata and map tiles
- Building the UI with `createElement`, `textContent` and document fragments, and why `innerHTML` with third-party text is unsafe
- Event delegation with `closest()`, and the default behaviour of form submit and why `preventDefault()` matters
- ES modules, and why separating data access (`api.js`) from rendering (`main.js`) makes code easier to change and debug
- Application state: keeping the current search parameters so "Load more" continues the original search even if the dropdowns change

**Robustness**
- Race conditions: a slow response arriving after a newer one can overwrite the correct results. `AbortController` cancels stale requests.
- Debouncing input to avoid firing a request on every keystroke
- Designing for the empty, loading, error and success states of every request
- Caching repeat requests in a `Map`

**Maps**
- How tile maps work: zoom levels, tile coordinates, `maxNativeZoom` versus `maxZoom`, and WMTS URL templates
- Leaflet needs `invalidateSize()` when a map is created inside a hidden container, so the map is initialised lazily when its tab is first shown
- Satellite data has gaps and processing delays, so the UI defaults to yesterday and restricts the date range per layer

**Web platform and tooling**
- The History API (`pushState` and `popstate`) for shareable search state
- Basic accessibility: keyboard support, focus management and `aria-live`
- Git workflow with small commits, and deploying a static site with GitHub Pages

## Bugs that taught me the most

- **Single quotes instead of backticks** in a URL template sent the literal text `${query}` to the API, so every search returned zero results. Reading the logged URL exposed it.
- **`Cannot read properties of null`** on page load came from an HTML `id` that did not match the JavaScript. One crash stopped the whole script, so the submit handler never attached and the page reloaded on submit.
- **A nested Git repository** (a clone inside another folder) caused "not a git repository" errors. Understanding where `.git` lives fixed it.
- **A missing `const items` line** produced no visible message, but the Console's red error pointed straight at it. Reading the Console first became my first debugging step.

## Future improvements

- Link an image to a map location and date ("view on map")
- Favourites saved in `localStorage`
- Infinite scroll using `IntersectionObserver`
- Search-field options (everything, title or keywords only)
- A custom year combobox with full keyboard support
- Automated tests for the API and helper functions

## Credits

Data and imagery courtesy of NASA: the [NASA Image and Video Library](https://images.nasa.gov/) and [Global Imagery Browse Services (GIBS)](https://earthdata.nasa.gov/gibs). Map rendering by [Leaflet](https://leafletjs.com/). This project is not affiliated with or endorsed by NASA.