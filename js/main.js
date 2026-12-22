const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");

form.addEventListener("submit", async (Event) => {
   Event.preventDefault();
    const query = input.value.trim();
    
    results.query = input.value.trim();
try{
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






