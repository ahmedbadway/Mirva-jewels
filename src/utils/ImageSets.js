// What the first images of a page ask the browser for: shared by the app and scripts/Prerender.mjs,
// which preloads them (the navbar logo everywhere, the first photo of the shop and of each product
// page). A preload only helps when it asks for exactly what the <img> asks for (same srcset, same
// sizes); anything else makes the browser download the image twice. So both read them from here.
// No import.meta.env in this file: Node runs it too.

/** Shop cards: about half the screen on phones, a third on tablets, 250px on desktop */
export const CARD_SIZES = "(max-width: 767px) 44vw, (max-width: 1279px) 30vw, 250px";

/** Product gallery: the full width on phones and tablets, a 560px column on desktop */
export const GALLERY_SIZES = "(max-width: 1023px) 100vw, 560px";

/** The navbar logo (h-10 w-10) */
export const NAV_LOGO_SIZES = "40px";

/** srcset of a generated photo (its 640px copy and its full size) under the site base path */
export const photoSrcSet = (photo, base) => `${base}${photo.srcSm} 640w, ${base}${photo.src} ${photo.w}w`;

/** srcset of the logo's two WebP sizes (scripts/build-products.mjs) under the site base path */
export const logoSrcSet = (set, base) => `${base}${set[160]} 160w, ${base}${set[512]} 512w`;
