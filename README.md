# NASA-Image-Explorer
# NASA Image Explorer

Search NASA's image library and view Earth satellite imagery by date.

## Status

In progress. Core features are being built step by step (see the roadmap below).

## Features

- Keyword search across NASA's image library
- Filters: year range and NASA center (e.g. JSC, KSC)
- Detail view with full image, description, and clickable keyword tags that run a new search
- Earth tab: Leaflet map with NASA GIBS satellite tiles and a date picker
- Loading skeletons, friendly empty-result messages, and placeholders for broken images
- Responsive layout that works on phones and laptops

## Tech Stack

- HTML, CSS, JavaScript (fetch API)
- [Leaflet](https://leafletjs.com/) for the interactive map
- [NASA Image and Video Library API](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf)
- [NASA GIBS](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api) (Global Imagery Browse Services) for satellite tiles

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/nasa-image-explorer.git
   ```
2. Open the project folder.
3. Open `index.html` in your browser (or use a local server such as the VS Code Live Server extension).

No API key is needed for the NASA Image and Video Library API.

## Roadmap

- [ ] Search page
- [ ] Results grid
- [ ] Filters (year range, NASA center)
- [ ] Detail view with keyword tags
- [ ] Earth tab with GIBS map and date picker
- [ ] Responsive layout
- [ ] Deploy (GitHub Pages or Vercel)

Stretch goals:

- [ ] Debounced search box
- [ ] Save favorites in localStorage

## Live Demo

Coming soon.

## Screenshots

Coming soon.

## Acknowledgements

Image and imagery data courtesy of NASA.

## Author

Laxmi
