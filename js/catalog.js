import { COUNTRIES, BUILDINGS } from "../data/buildings.js";

const filtersEl = document.getElementById("filters");
const gridEl = document.getElementById("grid");
const searchEl = document.getElementById("search");

let activeCountry = "all";
let query = "";

function renderFilters() {
  filtersEl.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.className = "btn" + (activeCountry === "all" ? " active" : "");
  allBtn.textContent = "Усі країни";
  allBtn.onclick = () => {
    activeCountry = "all";
    render();
  };
  filtersEl.appendChild(allBtn);

  for (const c of COUNTRIES) {
    const btn = document.createElement("button");
    btn.className = "btn" + (activeCountry === c.id ? " active" : "");
    btn.textContent = c.name;
    btn.onclick = () => {
      activeCountry = c.id;
      render();
    };
    filtersEl.appendChild(btn);
  }
}

function openBuildingPage(building) {
  location.href = `building.html?id=${encodeURIComponent(building.id)}`;
}

function renderGrid() {
  gridEl.innerHTML = "";

  const q = query.trim().toLowerCase();

  const list = BUILDINGS.filter((b) => {
    const byCountry = activeCountry === "all" ? true : b.country === activeCountry;
    const byQuery = !q
      ? true
      : (
          b.title.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q) ||
          b.country.toLowerCase().includes(q)
        );

    return byCountry && byQuery;
  });

  for (const b of list) {
    const card = document.createElement("div");
    card.className = "card";
    card.onclick = () => openBuildingPage(b);

    const countryName = COUNTRIES.find((c) => c.id === b.country)?.name || b.country;

    const imgHtml = b.images && b.images.length > 0
      ? `<div class="thumb"><img src="${b.images[0]}" alt="${b.title}"></div>`
      : `<div class="thumb"></div>`;

    card.innerHTML = `
      <div class="cardTop">
        ${imgHtml}
        <div>
          <div class="tag">${countryName}</div>
          <div class="title">${b.title}</div>
          <div class="meta">${b.city}</div>
        </div>
      </div>
      <div class="desc">${b.description}</div>
    `;

    gridEl.appendChild(card);
  }

  if (!list.length) {
    const empty = document.createElement("div");
    empty.style.color = "rgba(232,232,234,.7)";
    empty.textContent = "Нічого не знайдено.";
    gridEl.appendChild(empty);
  }
}

function render() {
  renderFilters();
  renderGrid();
}

searchEl.addEventListener("input", () => {
  query = searchEl.value;
  renderGrid();
});

render();