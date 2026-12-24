// The gold that fills a pressed button from the right, with a small turning ring beside the words.
import { $ } from "./utils.js";

export const FILL_MS = 620;

/** Starts filling. Returns what empties the button again. */
export function fill(button) {
  const gold = document.createElement("span");
  gold.className = "fill-up";
  gold.setAttribute("aria-hidden", "true");
  gold.innerHTML = `${$("span", button).outerHTML}<i class="spin-ring"></i>`;
  button.append(gold);
  button.classList.add("loading");
  return () => {
    gold.remove();
    button.classList.remove("loading");
  };
}
