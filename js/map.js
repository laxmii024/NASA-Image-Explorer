const LAYERS = {
  terra: {
    name: "Terra – true colour",
    id: "MODIS_Terra_CorrectedReflectance_TrueColor",
    matrix: "GoogleMapsCompatible_Level9",
    ext: "jpg",
    maxNative: 9,
    minDate: "2000-02-24",
  },
  aqua: {
    name: "Aqua – true colour",
    id: "MODIS_Aqua_CorrectedReflectance_TrueColor",
    matrix: "GoogleMapsCompatible_Level9",
    ext: "jpg",
    maxNative: 9,
    minDate: "2002-07-04",
  },
  viirs: {
    name: "VIIRS – true colour",
    id: "VIIRS_SNPP_CorrectedReflectance_TrueColor",
    matrix: "GoogleMapsCompatible_Level9",
    ext: "jpg",
    maxNative: 9,
    minDate: "2015-11-24",
  },
  night: {
    name: "Night lights (VIIRS)",
    id: "VIIRS_SNPP_DayNightBand_ENCC",
    matrix: "GoogleMapsCompatible_Level8",
    ext: "png",
    maxNative: 8,
    minDate: "2012-01-19",
  },
};

const GIBS = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best";

function tileUrl(layer, date) {
  // Note the order: {z}/{y}/{x} (row before column)
  return `${GIBS}/${layer.id}/default/${date}/${layer.matrix}/{z}/{y}/{x}.${layer.ext}`;
}

// GIBS may not have today's imagery yet, so default to yesterday (UTC)
function yesterday() {
  return new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

let map = null;
let tiles = null;

export function initMap() {
  const layerSelect = document.getElementById("layer-select");
  const dateInput = document.getElementById("date-input");

  for (const [key, layer] of Object.entries(LAYERS)) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = layer.name;
    layerSelect.append(option);
  }

  map = L.map("map", { worldCopyJump: true }).setView([20, 0], 3);

  // Dark fallback so blank tiles don't look broken
  dateInput.max = yesterday();
  dateInput.value = yesterday();

  function currentLayer() {
    return LAYERS[layerSelect.value];
  }

  function clampDate() {
    const layer = currentLayer();
    dateInput.min = layer.minDate;
    if (dateInput.value < layer.minDate) dateInput.value = layer.minDate;
    if (dateInput.value > dateInput.max) dateInput.value = dateInput.max;
  }

  function updateTiles() {
    clampDate();
    const layer = currentLayer();
    const url = tileUrl(layer, dateInput.value);

    if (tiles) map.removeLayer(tiles);
    tiles = L.tileLayer(url, {
      tileSize: 256,
      minZoom: 1,
      maxNativeZoom: layer.maxNative,
      maxZoom: layer.maxNative + 2,
      attribution:
        'Imagery: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA GIBS</a>',
    }).addTo(map);
  }

  layerSelect.addEventListener("change", updateTiles);
  dateInput.addEventListener("change", updateTiles);

  document.getElementById("prev-day").addEventListener("click", () => {
    dateInput.value = shiftDate(dateInput.value, -1);
    updateTiles();
  });
  document.getElementById("next-day").addEventListener("click", () => {
    dateInput.value = shiftDate(dateInput.value, 1);
    updateTiles();
  });

  // Preset events: jump to a place and date
  document.querySelector(".presets").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-date]");
    if (!btn) return;
    layerSelect.value = "terra";
    dateInput.value = btn.dataset.date;
    map.setView([Number(btn.dataset.lat), Number(btn.dataset.lng)], Number(btn.dataset.zoom));
    updateTiles();
  });

  updateTiles();
}

// Leaflet miscalculates size if the map was created while hidden
export function refreshMap() {
  if (map) map.invalidateSize();
}