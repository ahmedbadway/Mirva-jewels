// The clear film over the necklaces: 16 rendered frames of light, moved by the scroll.
import { asset, media } from "./data/Catalog.js";

const WIDTH = 600;
const HEIGHT = 800;
let frames = null;

const load = () =>
  (frames ??= media.film.map((path) => {
    const image = new Image();
    image.src = asset(path);
    return image;
  }));

/** position 0..1: blends the two nearest frames. Skips the draw when nothing would change. */
export function drawFilm(piece, position) {
  const all = load();
  if (all.length < 2) return;
  const at = Math.round(position * (all.length - 1) * 8) / 8;
  if (piece.filmAt === at) return;
  const i = Math.min(Math.floor(at), all.length - 2);
  if (!all[i].naturalWidth || !all[i + 1].naturalWidth) return;
  piece.filmAt = at;
  const { film } = piece;
  film.clearRect(0, 0, WIDTH, HEIGHT);
  film.globalCompositeOperation = "lighter";
  film.globalAlpha = 1 - (at - i);
  film.drawImage(all[i], 0, 0);
  film.globalAlpha = at - i;
  film.drawImage(all[i + 1], 0, 0);
}
