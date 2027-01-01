const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const yearSelect = document.getElementById("year-select");
const centerSelect = document.getElementById("center-select");
const loadMoreBtn = document.getElementById("load-more");

let currentPage = 1;
let currentParams = null;

// Fill the year dropdown once, when the page loads
const currentYear = new Date().getFullYear();

for (let year = currentYear; year >= 1920; year--) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearSelect.append(option);
}

// Fetch one page of results and draw it.
// append = false: new search, replace the grid
// append = true: "Load more", keep the existing cards
async function fetchAndRender(page, append) {
  currentParams.set("page", page);

  if (append) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";
  } else {
    loadMoreBtn.hidden = true;
    results.textContent = "Loading...";
  }

  try {
    const url = `https://images-api.nasa.gov/search?${currentParams}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const data = await response.json();
    const items = data.collection.items;
    const totalHits = data.collection.metadata.total_hits;

    if (!append) results.innerHTML = "";

    if (items.length === 0 && !append) {
      const message = document.createElement("p");
      message.textContent = `No images found for "${currentParams.get("q")}".`;
      results.append(message);
      return;
    }

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";

      const img = document.createElement("img");
      img.src = item.links[0].href;
      img.alt = item.data[0].title;

      const title = document.createElement("h3");
      title.textContent = item.data[0].title;

      card.append(img, title);
      results.append(card);
    });

    currentPage = page;

    // Show the button only if there are more results to fetch
    const shown = results.querySelectorAll(".card").length;
    loadMoreBtn.hidden = shown >= totalHits;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = "Load more";
  } catch (error) {
    console.error(error);
    if (append) {
      // keep the existing cards and let the user retry
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Failed. Click to retry";
    } else {
      results.textContent = "Something went wrong. Please check your connection and try again.";
    }
  }
}

// New search: build the params once and store them
form.addEventListener("submit", (event) => {
  event.preventDefault();

  currentParams = new URLSearchParams({
    q: input.value.trim(),
    media_type: "image",
  });

  if (yearSelect.value) {
    currentParams.set("year_start", yearSelect.value);
    currentParams.set("year_end", yearSelect.value);
  }
  if (centerSelect.value) {
    currentParams.set("center", centerSelect.value);
  }

  fetchAndRender(1, false);
});

// Load more: continue the stored search on the next page
loadMoreBtn.addEventListener("click", () => {
  fetchAndRender(currentPage + 1, true);
});