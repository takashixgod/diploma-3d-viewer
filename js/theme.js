const THEME_STORAGE_KEY = "diploma-theme";

function getSavedTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : null;
}

function getPreferredTheme() {
  const saved = getSavedTheme();
  if (saved) {
    return saved;
  }

  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  return prefersLight ? "light" : "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const buttons = document.querySelectorAll("[data-theme-toggle]");
  buttons.forEach((button) => {
    if (theme === "dark") {
      button.textContent = "☀";
      button.setAttribute("aria-label", "Увімкнути світлу тему");
      button.setAttribute("title", "Увімкнути світлу тему");
    } else {
      button.textContent = "☾";
      button.setAttribute("aria-label", "Увімкнути темну тему");
      button.setAttribute("title", "Увімкнути темну тему");
    }
  });
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
}

function setupThemeButtons() {
  const buttons = document.querySelectorAll("[data-theme-toggle]");
  buttons.forEach((button) => {
    button.addEventListener("click", toggleTheme);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);
  setupThemeButtons();
});