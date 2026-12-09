// Product data is generated from the products/ folders by scripts/build-products.mjs.
import products from "./generated/products.json";
import reviews from "./generated/reviews.json";
import media from "./generated/media.json";

export { products, reviews, media };

export const productsByCode = new Map(products.map((p) => [p.code, p]));

/** Categories in the order they first appear (product codes are sorted). Keyed by the Arabic name. */
export const categories = (() => {
  const seen = new Map();
  for (const p of products) {
    const key = p.category.ar || p.category.en;
    if (key && !seen.has(key)) seen.set(key, { key, name: p.category });
  }
  return [...seen.values()];
})();

export const categoryKey = (p) => p.category.ar || p.category.en;
