const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const yearSelect = document.getElementById("year-select");
const centerSelect = document.getElementById("center-select");
const currentYear = new Date().getFullYear();

for(let year = currentYear; year >= 1920; year--){
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearSelect.append(option);
}

form.addEventListener("submit", async (Event) => {
   Event.preventDefault();
    const query = input.value.trim();
    
    results.textContent = "Loading...";

    try {
    // Build the URL from the search box and both dropdowns
    const params = new URLSearchParams({ q: query, media_type: "image" });

    if (yearSelect.value) {
      params.set("year_start", yearSelect.value);
      params.set("year_end", yearSelect.value);
    }
    if (centerSelect.value) {
      params.set("center", centerSelect.value);
    }

    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`;
    const response = await fetch(url);
    
  if(!response.ok){
    throw new Error(`Server responded with ${response.status}`);
  }
    const data = await response.json();
    const items = data.collection.items;
    
    results.innerHTML = "";
    if(items.length === 0){
    const message = document.createElement("p");
    message.textContent = `No images found for "${query}".`;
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
} catch (error){
  console.error(error);
  results.textContent = "Something went wrong.Please check your connection and try again.";

}
});






