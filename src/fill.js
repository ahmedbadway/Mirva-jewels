// The colour that fills a pressed button from the right, with a small turning ring beside the words.
import { $ } from "./utils.js";

export const FILL_MS = 620;

/** Starts filling. Returns what empties the button again. */
export function fill(button) {
  const cover = document.createElement("span");
  cover.className = "fill-up";
  cover.setAttribute("aria-hidden", "true");
  cover.innerHTML = `${$("span", button).outerHTML}<i class="spin-ring"></i>`;
  button.append(cover);
  button.classList.add("loading");
  return () => {
    cover.remove();
    button.classList.remove("loading");
  };
}
