/*
 * Real URLs on the History API:  /   /#gift   /about/   /shop/   /shop/#bangles   /product/3/
 * The build writes an HTML file for each page (scripts/Prerender.mjs), so GitHub Pages answers them
 * directly with their own title and link preview. Links shared from the older sites still open.
 */
import { BASE, categories, findPiece } from "./data/Catalog.js";

const decode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

export const homeHref = BASE;
export const aboutHref = `${BASE}about/`;
export const sectionHref = (id) => `${BASE}#${id}`;
export const shopHref = (slug) => `${BASE}shop/${slug ? `#${encodeURIComponent(slug)}` : ""}`;
export const pieceHref = (code) => `${BASE}product/${encodeURIComponent(code)}/`;

/** #/shop, #/product/3 (the first site) and /reviews/ (no longer a page). */
export function moveOldLinks() {
  const old = location.hash.match(/^#\/(.*?)\/?$/);
  if (old) {
    const [page, code] = old[1].split("/");
    const to = page === "shop" ? shopHref() : page === "about" ? aboutHref : page === "product" && code ? pieceHref(decode(code)) : homeHref;
    history.replaceState(null, "", to);
  } else if (location.pathname === `${BASE}reviews/`) {
    history.replaceState(null, "", homeHref);
  }
}

/** The page an address opens. */
export function routeOf({ pathname, hash }) {
  const path = `/${decode(pathname).slice(BASE.length)}`.replace(/index\.html$/, "").replace(/\/+$/, "");
  if (path === "") return { page: "home", key: "home", section: hash.slice(1) };
  if (path === "/about") return { page: "about", key: "about" };
  if (path === "/shop") {
    const category = categories.find((c) => c.slug === decode(hash.slice(1)));
    return { page: "shop", category, key: `shop:${category?.slug || ""}` };
  }
  const piece = findPiece(path.match(/^\/product\/([^/]+)$/)?.[1]);
  if (piece) return { page: "piece", piece, key: `piece:${piece.code}` };
  return { page: "missing", key: "missing" };
}

export const currentRoute = () => routeOf(location);

export const isInternal = (link) =>
  link.origin === location.origin &&
  link.pathname.startsWith(BASE) &&
  !link.target &&
  !link.pathname.includes("/generated/");
