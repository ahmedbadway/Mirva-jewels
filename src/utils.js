export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const arabicNumber = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
export const priceText = (n) => `${arabicNumber(n)} جنيه`;

/** A price to read from afar: the number large, the word small. */
export const bigPrice = (n) => `<b>${arabicNumber(n)}</b> جنيه`;

export const isWide = () => innerWidth >= 760;

/** Texts come from files the owner edits by hand: they go into HTML escaped. */
export const esc = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// localStorage can throw (private mode, storage full): it must never break the site.
export function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // the bag just does not survive a reload
  }
}
