import {
  appendCarousel,
  clear,
  createCarouselItem,
  start,
} from "./Carousel.js";

const breedSelect = document.getElementById("breedSelect");
const infoDump = document.getElementById("infoDump");
const progressBar = document.getElementById("progressBar");
const getFavouritesBtn = document.getElementById("getFavouritesBtn");
const API_KEY = "";

async function initialLoad() {
  try {
    const response = await fetch("https://api.thecatapi.com/v1/breeds");
    if (!response.ok) {
      throw new Error("HTTP error! status: " + response.status);
    }
    const breeds = await response.json();
    breeds.forEach((breed) => {
      const options = document.createElement("option");
      options.value = breed.id;
      options.textContent = breed.name;
      breedSelect.appendChild(options);
    });
    handleBreedSelect({ target: { value: breeds[0].id } });
  } catch (error) {
    console.log("Error fetching data: " + error);
  }
}

initialLoad();

breedSelect.addEventListener("change", handleBreedSelect);

async function handleBreedSelect(event) {
  const breedId = event.target.value;
  try {
    const response = await fetch(
      `https://api.thecatapi.com/v1/images/search?breed_ids=${breedId}&limit=5`
    );
    if (!response.ok) {
      throw new Error("HTTP error! status: " + response.status);
    }

    const images = await response.json();
    console.log(images);

    clear();

    images.forEach((imgObj) => {
      console.log(imgObj);
      const carouselItem = createCarouselItem(
        imgObj.url,
        "Cat Image",
        imgObj.id
      );
      appendCarousel(carouselItem);
    });

    const breedResponse = await fetch(
      `https://api.thecatapi.com/v1/breeds/${breedId}`
    );
    const breedInfo = await breedResponse.json();
    infoDump.innerHTML = `
        <h2>${breedInfo.name}</h2>
        <p><strong>Origin:</strong> ${breedInfo.origin}</p>
        <p><strong>Temperament:</strong> ${breedInfo.temperament}</p>
        <p><strong>Description:</strong> ${breedInfo.description}</p>
      `;
    start();
  } catch (error) {
    console.log("Error fetching data: " + error);
  }
}
