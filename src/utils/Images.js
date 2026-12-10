// Every generated media path is relative; this prefixes the site base (GitHub Pages repo path).
import { photoSrcSet } from "./ImageSets.js";

export const BASE = import.meta.env.BASE_URL;

export const asset = (path) => (path ? `${BASE}${path}` : "");

export function srcSet(photo) {
  if (!photo) return undefined;
  return photoSrcSet(photo, BASE);
}
