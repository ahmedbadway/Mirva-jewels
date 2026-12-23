// Product data is generated from the products/ folders by scripts/build-products.mjs.
import allPieces from "./generated/products.json";
import reviews from "./generated/reviews.json";
import media from "./generated/media.json";
import Config from "./Config.js";
import { categorySlug, sortCategories } from "./Categories.js";

export { media };

// The shop opens with the pieces of the home page, in their order there. The rest follow by code.
const { hero, featured, house, evening } = Config.home;
const front = [...featured, hero, house, ...evening].map(String);
const place = ({ code }) => (front.includes(code) ? front.indexOf(code) : front.length);
export const products = [...allPieces].sort((a, b) => place(a) - place(b));

/** Real WhatsApp screenshots only: the marked samples are never shown. */
export const reviewShots = reviews.filter((review) => !review.sample);

const byCode = new Map(products.map((product) => [product.code, product]));
export const findPiece = (code) => byCode.get(String(code));

export const categories = sortCategories([...new Set(products.map((p) => p.category.ar).filter(Boolean))]).map(
  (name) => ({
    name,
    slug: categorySlug(name),
    items: products.filter((p) => p.category.ar === name),
  }),
);

/** "/" locally, "/Mirva-jewels/" on GitHub Pages. */
export const BASE = import.meta.env.BASE_URL;
export const asset = (path) => BASE + path;
