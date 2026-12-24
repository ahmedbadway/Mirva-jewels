/*
 * Everything that moves. measure() reads the page once after it changes; tick() runs every frame and
 * only writes transforms, so scrolling never makes the browser lay the page out again.
 */
import { chainRoute } from "./chain/route.js";
import { drawFilm } from "./film.js";
import { sheet } from "./bag.js";
import { $, $$, clamp, easeInOut, easeOut } from "./utils.js";

const app = $("#app");
const header = $("header");
const flipImage = $("#flip");
const sheetEl = $("#sheet");

export const scene = {
  chain: null,
  calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
  now: 0,
  height: 0,
  maxY: 0,
};

let width = 0;
let items = { lines: [], photos: [], cuts: [], headings: [], stage: null, dark: [] };
let entered = 0;
let lastY = 0;
let velocity = 0;
let headerY = 0;
let headerUp = true;
let flip = null;
let sheetOpen = 0;

const pageBox = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
};

export function measure() {
  width = document.documentElement.clientWidth;
  scene.height = innerHeight;
  const stage = $(".stg", app);
  items = {
    lines: $$(".ln > span", app).map((el) => ({ el, ...pageBox(el.parentNode) })),
    photos: $$(".fig:not(.cut)", app).map((el, i) => ({
      el,
      image: el.firstElementChild,
      mask: el.dataset.mask,
      key: `photo${i}`,
      ...pageBox(el),
    })),
    cuts: $$(".cut", app).map((el, i) => ({
      el,
      image: $("img", el),
      film: $(".plx", el)?.getContext("2d"),
      mask: el.dataset.mask,
      key: `cut${i}`,
      ...pageBox(el),
    })),
    // k, id and s are what Chain.build() reads: the word, its number, the side the chain starts on
    headings: $$(".gl", app).map((el, i) => ({
      k: el.dataset.g,
      id: i + 1,
      key: `word${i}`,
      s: i % 2 ? -1 : 1,
      ...pageBox($("svg", el)),
    })),
    stage: stage ? { slides: $$(".sl", stage), ...pageBox(stage) } : null,
    dark: $$("[data-dark]", app).map(pageBox),
  };
  scene.maxY = document.documentElement.scrollHeight - scene.height;
  const { chain } = scene;
  if (!chain) return;
  const head = chain.head;
  chain.size(width, scene.height, Math.min(devicePixelRatio || 1, width > 760 ? 1.5 : 2));
  chain.clearOcc();
  const { stage: slides, headings, photos } = items;
  chain.build(chainRoute(app, headings, pageBox, width, chain.u), headings, [
    ...photos.filter((p) => p.mask),
    ...(slides ? [{ ...slides, x: -300, w: width + 600 }] : []),
  ]);
  chain.head = Math.min(head, chain.len || 0);
}

/** A new page is in place: start its entrance, and put the chain where the scroll is. */
export function enterPage(fromPhoto) {
  measure();
  keepHeader(0.4);
  entered = scene.now;
  const { chain } = scene;
  if (chain?.pts) {
    chain.head = scrollY ? chain.target(scrollY, scene.maxY) : 0;
    chain.v = 0;
  }
  if (flip) flip.el.style.visibility = "";
  flip = null;
  flipImage.style.display = "none";
  const el = fromPhoto && $(".gal .fig", app);
  if (!el || scene.calm) return;
  const to = el.getBoundingClientRect();
  flipImage.src = fromPhoto.src;
  flipImage.style.cssText = `display:block;width:${to.width}px;height:${to.height}px`;
  flip = { el, from: fromPhoto.box, to: { x: to.left, y: to.top, w: to.width }, start: scene.now };
  el.style.visibility = "hidden";
}

let headerStays = 0;

/** A jump to another part of the page is not the visitor scrolling down: the header stays. */
export function keepHeader(seconds) {
  headerStays = scene.now + seconds;
  headerUp = true;
  header.classList.remove("hid");
}

function moveHeader(y, height) {
  header.classList.toggle("sc", y > height * 0.55);
  header.classList.toggle("over", y > 24);
  if (scene.now < headerStays) headerY = y;
  if (Math.abs(y - headerY) > 6) {
    const up = y < headerY || y < 80;
    headerY = y;
    if (up !== headerUp) header.classList.toggle("hid", !(headerUp = up));
  }
  header.classList.toggle(
    "on",
    items.dark.some((d) => y + 32 > d.y && y + 32 < d.y + d.h),
  );
}

function moveLines(y, height, age) {
  for (const line of items.lines) {
    if (line.y > y + height * 1.2 || line.y + line.h < y - height * 0.2) continue;
    const shown = scene.calm
      ? 1
      : Math.min(
          clamp((y + height * 0.97 - line.y) / (height * 0.17)),
          clamp((age - 0.15 - ((line.y - y) / height) * 0.35) / 0.75),
        );
    const down = (1 - easeOut(shown)) * 115;
    if (line.down === down) continue;
    line.down = down;
    line.el.style.transform = down ? `translate3d(0,${down.toFixed(2)}%,0)` : "";
  }
}

function movePhotos(y, height, age, hidesChain) {
  for (const photo of items.photos) {
    if (photo.y > y + height * 1.4 || photo.y + photo.h < y - height * 0.4) continue;
    const shown = scene.calm
      ? 1
      : easeOut(Math.min(clamp((y + height * 1.02 - photo.y) / (height * 0.62)), clamp((age - 0.05) / 1.1)));
    if (photo.shown !== shown) {
      photo.shown = shown;
      const crop = (1 - shown) * 13;
      photo.el.style.clipPath = shown < 1 ? `inset(${crop * 0.7}% ${crop}%)` : "";
      photo.image.style.transform = shown < 1 ? `scale(${1 + 0.22 * (1 - shown)})` : "";
    }
    if (photo.mask && !flip)
      hidesChain.push({ key: photo.key, tex: photo.mask, x: photo.x, y: photo.y, w: photo.w, h: photo.h });
  }
}

function moveCuts(time, y, height, age, hidesChain) {
  const { calm, chain } = scene;
  for (const piece of items.cuts) {
    if (piece.y > y + height * 1.3 || piece.y + piece.h < y - height * 0.3) continue;
    const offset = calm ? 0 : (piece.y + piece.h / 2 - y - height / 2) / height;
    const shown = calm
      ? 1
      : easeOut(Math.min(clamp((y + height * 1.02 - piece.y) / (height * 0.5)), clamp((age - 0.05) / 1.2)));
    if (piece.mask) {
      // the chain runs through this one: it must stay exactly where its mask is
      const rise = (1 - shown) * 60;
      piece.el.style.transform = rise ? `translate3d(0,${rise}px,0)` : "";
      hidesChain.push({ key: piece.key, tex: piece.mask, x: piece.x, y: piece.y + rise, w: piece.w, h: piece.h });
      continue;
    }
    const { film } = piece;
    const swing = calm
      ? 0
      : clamp((chain?.sway || 0) * (film ? 2.6 : 1.2), -3, 3) + Math.sin(time * 0.9 + piece.y) * (film ? 0.45 : 0.3);
    piece.image.style.transform = `translate3d(${film ? 0 : (offset * -3).toFixed(2)}%,${(offset * (film ? 5 : -5)).toFixed(2)}%,0) rotate(${swing.toFixed(3)}deg) scale(${(1 + 0.1 * (1 - shown)).toFixed(3)})`;
    if (film) drawFilm(piece, clamp(0.5 - offset * 0.62 + (calm ? 0 : Math.sin(time * 0.55 + piece.y) * 0.05)));
  }
}

/** The evening pieces: each slide wipes up over the one before it. */
function moveStage(y, height, hidesChain) {
  const { stage } = items;
  if (!stage || y + height < stage.y - 200 || y > stage.y + stage.h + 200) return;
  hidesChain.push({ key: "stage", x: 0, y: stage.y, w: width, h: stage.h });
  const progress = clamp((y - stage.y) / (stage.h - height || 1));
  const step = 0.92 / (stage.slides.length - 1 || 1);
  stage.slides.forEach((slide, i) => {
    if (!i) return;
    const shown = easeInOut((progress - (i - 1) * step - step * 0.26) / (step * 0.7));
    slide.style.clipPath = `inset(${(1 - shown) * 100}% 0 0 0)`;
    slide.style.visibility = shown ? "" : "hidden";
    $("img", slide).style.transform = `translateY(${(1 - shown) * 30}%) scale(${1.12 - 0.12 * shown})`;
    $(".im", stage.slides[i - 1]).style.transform = `translateY(${-shown * 12}%)`;
  });
}

/** The photo you tapped travels to its place on the piece's page. */
function moveFlip(time) {
  if (!flip) return;
  const p = clamp((time - flip.start) / 0.85);
  const e = easeInOut(p);
  const { from, to } = flip;
  const at = (key) => from[key] + (to[key] - from[key]) * e;
  flipImage.style.transform = `translate(${at("x")}px,${at("y")}px) scale(${at("w") / to.w})`;
  const target = items.photos.find((photo) => photo.el === flip.el);
  if (target) {
    target.shown = 1;
    target.el.style.clipPath = target.image.style.transform = "";
  }
  if (p < 1) return;
  flip.el.style.visibility = "";
  flipImage.style.display = "none";
  entered = time - 2;
  flip = null;
}

function moveSheet(dt) {
  if (sheetOpen === sheet.target) return;
  sheetOpen += (sheet.target - sheetOpen) * (1 - Math.exp(-dt * (scene.calm ? 60 : 9)));
  if (Math.abs(sheet.target - sheetOpen) < 0.002) sheetOpen = sheet.target;
  sheetEl.style.setProperty("--o", sheetOpen);
  if (!sheetOpen) sheetEl.style.visibility = "hidden";
}

export function tick(time, dt) {
  scene.now = time;
  const { calm, chain, height, maxY } = scene;
  const y = scrollY;
  const speed = dt ? (y - lastY) / dt / 60 : 0;
  velocity += (speed - velocity) * (1 - Math.exp(-dt * 10));
  lastY = y;
  const age = time - entered;
  const hidesChain = [];
  moveHeader(y, height);
  moveLines(y, height, age);
  movePhotos(y, height, age, hidesChain);
  moveCuts(time, y, height, age, hidesChain);
  for (const word of items.headings)
    if (word.y < y + height * 1.4 && word.y + word.h > y - height * 0.4)
      hidesChain.push({ key: word.key, k: word.k, x: word.x, y: word.y, w: word.w });
  moveStage(y, height, hidesChain);
  moveFlip(time);
  moveSheet(dt);
  if (!chain?.pts) return;
  if (calm) {
    chain.head = chain.len;
    chain.sway = 0;
  } else {
    chain.step(Math.min(dt, 0.05), y, velocity, maxY, age);
  }
  chain.setOcc(hidesChain);
  chain.draw(calm ? 0 : time, y);
}
