import { writeStore } from "./Storage.js";

export const THEME_KEY = "mirva.theme";
const THEME_COLOR = { dark: "#0d0c0a", light: "#f8f7f4" };

export function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  // Keep the browser bar in step with the chosen theme, not only the OS preference.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLOR[theme]));
  writeStore(THEME_KEY, theme);
}
