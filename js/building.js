import { getBuildingById, getCountryName } from "../data/buildings.js";

const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const building = getBuildingById(id);

const titleEl = document.getElementById("title");
const subtitleEl = document.getElementById("subtitle");
const infoTitleEl = document.getElementById("infoTitle");
const metaEl = document.getElementById("meta");
const descEl = document.getElementById("desc");
const viewerBtn = document.getElementById("viewerBtn");

const mainPhotoEl = document.getElementById("mainPhoto");
const sidePhoto1El = document.getElementById("sidePhoto1");
const sidePhoto2El = document.getElementById("sidePhoto2");

function renderPhoto(container, src, altText) {
  if (!src) {
    container.innerHTML = `<div class="emptyPhoto">Фотографію поки що не додано</div>`;
    return;
  }

  container.innerHTML = `<img src="${src}" alt="${altText}">`;
}

async function loadBuildingText(textFilePath, fallbackText) {
  if (!textFilePath) {
    return fallbackText || "Опис поки що не додано.";
  }

  try {
    const response = await fetch(textFilePath);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    const cleanedText = text.trim();

    return cleanedText || fallbackText || "Опис поки що не додано.";
  } catch (error) {
    console.error("Не вдалося завантажити текстовий файл:", error);
    return fallbackText || "Опис поки що не додано.";
  }
}

async function initBuildingPage() {
  if (!building) {
    titleEl.textContent = "Будівлю не знайдено";
    subtitleEl.textContent = "";
    infoTitleEl.textContent = "Помилка";
    metaEl.textContent = "Перевірте id в адресному рядку.";
    descEl.textContent = "Не вдалося знайти інформацію про цей об’єкт.";
    viewerBtn.style.display = "none";

    mainPhotoEl.innerHTML = `<div class="emptyPhoto">Фотографії недоступні</div>`;
    sidePhoto1El.innerHTML = `<div class="emptyPhoto">Фотографії недоступні</div>`;
    sidePhoto2El.innerHTML = `<div class="emptyPhoto">Фотографії недоступні</div>`;
    return;
  }

  const countryName = getCountryName(building.country);

  titleEl.textContent = building.title;
  subtitleEl.textContent = `${building.city} • ${countryName}`;
  infoTitleEl.textContent = building.title;
  metaEl.textContent = `${building.city}, ${countryName}`;

  descEl.textContent = "Завантаження опису...";

  const fullText = await loadBuildingText(building.textFile, building.description);
  descEl.textContent = fullText;

  viewerBtn.href = `viewer.html?id=${encodeURIComponent(building.id)}`;

  const images = building.images || [];
  renderPhoto(mainPhotoEl, images[0], `${building.title} — головне фото`);
  renderPhoto(sidePhoto1El, images[1], `${building.title} — фото 2`);
  renderPhoto(sidePhoto2El, images[2], `${building.title} — фото 3`);
}

initBuildingPage();