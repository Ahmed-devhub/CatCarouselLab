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

const API_KEY =
  "live_cXhJMlwvzCE6xnQCifwPuUUMHMcwIdLpj6PdkTGe1FVBI5itNN99Lux3HaO7L1xa";

axios.defaults.baseURL = "https://api.thecatapi.com/v1";
axios.defaults.headers.common["x-api-key"] = API_KEY;

function updateProgress(event) {
  console.log("ProgressEvent:", event);
  if (event.lengthComputable) {
    const percent = Math.round((event.loaded * 100) / event.total);
    progressBar.style.width = percent + "%";
  } else {
    progressBar.style.width = "100%";
  }
}

axios.interceptors.request.use((config) => {
  console.log(`Starting request to ${config.url}`);
  progressBar.style.width = "0%";
  document.body.style.cursor = "progress";
  return config;
});

axios.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}`);
    progressBar.style.width = "100%";
    setTimeout(() => {
      progressBar.style.width = "0%";
    }, 800);
    document.body.style.cursor = "default";
    return response;
  },
  (error) => {
    progressBar.style.width = "0%";
    document.body.style.cursor = "default";
    console.log("Request failed:", error);
    return Promise.reject(error);
  }
);

async function initialLoad() {
  try {
    const response = await axios.get("/breeds", {
      onDownloadProgress: updateProgress,
    });
    const breeds = response.data;

    breeds.forEach((breed) => {
      const options = document.createElement("option");
      options.value = breed.id;
      options.textContent = breed.name;
      breedSelect.appendChild(options);
    });

    if (breeds.length > 0) {
      await handleBreedSelect({ target: { value: breeds[0].id } });
    }
  } catch (error) {
    console.log("Error fetching breeds: ", error);
  }
}

initialLoad();

breedSelect.addEventListener("change", handleBreedSelect);

async function handleBreedSelect(event) {
  const breedId = event.target.value;
  try {
    const { data: images } = await axios.get(
      `/images/search?breed_ids=${breedId}&limit=5`,
      { onDownloadProgress: updateProgress }
    );

    console.log(images);

    const { data: breedInfo } = await axios.get(`/breeds/${breedId}`, {
      onDownloadProgress: updateProgress,
    });

    if (!images.length) {
      clear();
      infoDump.innerHTML = `
    <h2>${breedInfo.name || "Unknown Breed"}</h2>
    <p><strong>Origin:</strong> ${breedInfo.origin || "Unknown"}</p>
    <p><strong>Temperament:</strong> ${
      breedInfo.temperament || "Not available"
    }</p>
    <p><strong>Description:</strong> ${
      breedInfo.description || "No description available."
    }</p>
    <p style="color: red;"><em>No images available for this breed.</em></p>
  `;
      return;
    }

    clear();

    images.forEach((imgObj) => {
      const carouselItem = createCarouselItem(
        imgObj.url,
        "Cat Image",
        imgObj.id
      );
      appendCarousel(carouselItem);
    });

    infoDump.innerHTML = `
      <h2>${breedInfo.name}</h2>
      <p><strong>Origin:</strong> ${breedInfo.origin}</p>
      <p><strong>Temperament:</strong> ${breedInfo.temperament}</p>
      <p><strong>Description:</strong> ${breedInfo.description}</p>
    `;

    start();
  } catch (error) {
    console.log("Error fetching breed data: ", error);
  }
}

export async function favourite(imgId) {
  try {
    const { data: favourites } = await axios.get("/favourites");

    console.log("Checking for imgId:", imgId);

    const fav = favourites.find((f) => f.image_id === imgId);

    console.log("Current favourites:", favourites);

    if (fav) {
      await axios.delete(`/favourites/${fav.id}`);
      console.log(`Removed favourite for image ${imgId}`);
    } else {
      await axios.post("/favourites", { image_id: imgId });
      console.log(`Added favourite for image ${imgId}`);
    }
  } catch (error) {
    console.log("Error toggling favourite:", error);
  }
}

async function getFavourites() {
  try {
    const { data: favourites } = await axios.get("/favourites");
    console.log("Fetched favourites:", favourites);

    clear();

    for (const fav of favourites) {
      let imgUrl = fav.image?.url;

      if (!imgUrl) {
        const { data: imgData } = await axios.get(`/images/${fav.image_id}`);
        imgUrl = imgData.url;
      }

      const carouselItem = createCarouselItem(
        imgUrl,
        "Favourite Cat",
        fav.image_id
      );
      appendCarousel(carouselItem);
    }

    infoDump.innerHTML = "<h2>Your Favourites</h2>";
    start();
  } catch (error) {
    console.log("Error fetching favourites:", error);
  }
}

getFavouritesBtn.addEventListener("click", getFavourites);
