/*
 * Putting a piece in the bag. The button fills, then the piece itself lifts off its photo and flies
 * into the bag in the header, leaving a few sparks of gold. One tap is enough; a finger held down
 * until the button is full does the same.
 */
import { addPiece, openBag } from "./bag.js";
import { asset, findPiece } from "./data/Catalog.js";
import { fill, FILL_MS } from "./fill.js";
import { icons } from "./icons.js";
import { keepHeader, scene } from "./scene.js";
import { $, clamp, easeInOut } from "./utils.js";

const LIFT_MS = 300;
const FLY_MS = 860;
const SPARKS = 22;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The flying piece's photo, asked for while the button fills. */
function loadPhoto(code) {
  const piece = findPiece(code);
  const shot = piece?.cut || piece?.photos[0];
  if (!shot) return Promise.resolve();
  const image = new Image();
  image.src = asset(shot.src);
  return image.decode().catch(() => {});
}

/** Where the piece takes off: over its photo when that is on screen, else above the button. */
function takeOff(button) {
  const photo = $(".fig", button.closest(".card") || $(".gal") || document.body);
  const box = photo?.getBoundingClientRect();
  const seen = box && box.bottom > 160 && box.top < innerHeight - 160 && box.right > 0 && box.left < innerWidth;
  const from = seen ? box : button.getBoundingClientRect();
  const w = seen ? Math.min(box.width * 0.55, 260) : 170;
  return {
    x: clamp(from.left + from.width / 2, w / 2, innerWidth - w / 2),
    y: seen ? clamp(from.top + from.height / 2, 150, innerHeight - 110) : from.top - 130,
    w,
    photo: seen ? photo : null,
  };
}

/** The arc from one point to another, as evenly spaced steps: { x, y, e }, e going from 0 to 1. */
function arc(from, to, steps) {
  const top = Math.min(from.y, to.y) - 50;
  const bend = { x: from.x + (to.x - from.x) * 0.6, y: Math.max(top, -10) };
  return Array.from({ length: steps + 1 }, (_, i) => {
    const e = easeInOut(i / steps);
    const at = (key) => (1 - e) ** 2 * from[key] + 2 * (1 - e) * e * bend[key] + e ** 2 * to[key];
    return { x: at("x"), y: at("y"), e };
  });
}

function flying(className) {
  const el = document.createElement("div");
  el.className = className;
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);
  return el;
}

function leaveSparks(path) {
  path.forEach(({ x, y }, i) => {
    if (i < 3) return;
    setTimeout(
      () => {
        const spark = flying("spark");
        const side = ((i * 37) % 26) - 13;
        const size = 0.5 + ((i * 53) % 10) / 11;
        spark.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(${size})`, opacity: 1 },
            { transform: `translate(${x + side}px,${y + 16 + ((i * 29) % 28)}px) scale(0)`, opacity: 0 },
          ],
          { duration: 760, easing: "ease-out", fill: "both" },
        );
        setTimeout(() => spark.remove(), 780);
      },
      (FLY_MS * i) / path.length,
    );
  });
}

async function flyToBag(piece, button) {
  const shot = piece.cut || piece.photos[0];
  if (!shot) return;
  const { x, y, w, photo } = takeOff(button);
  const h = Math.min((w * shot.h) / shot.w, 420);
  const el = flying("flyer");
  el.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
  el.innerHTML = `<img src="${asset(shot.src)}" alt="" decoding="sync">`;
  const lifted = { x, y: y - 16 };
  photo?.animate([{ opacity: 1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 0.2, offset: 0.75 }, { opacity: 1 }], 1600);
  el.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(0.94)`, opacity: 0 },
      { transform: `translate(${lifted.x}px,${lifted.y}px) scale(1.06) rotate(-3deg)`, opacity: 1 },
    ],
    { duration: LIFT_MS, easing: "ease-out", fill: "both" },
  );
  await wait(LIFT_MS);
  const bag = $("[data-bag]").getBoundingClientRect();
  const path = arc(lifted, { x: bag.left + bag.width / 2, y: bag.top + bag.height / 2 }, SPARKS);
  const turn = bag.left < x ? -24 : 24;
  // small enough at the end to go into the bag, whatever size it started at
  const last = 30 / Math.max(w, h);
  el.animate(
    path.map((p) => ({
      transform: `translate(${p.x}px,${p.y}px) scale(${1.06 + (last - 1.06) * p.e}) rotate(${-3 + turn * p.e}deg)`,
      opacity: p.e > 0.97 ? 0.4 : 1,
    })),
    { duration: FLY_MS, fill: "both" },
  );
  leaveSparks(path);
  await wait(FLY_MS);
  el.remove();
}

const CATCH = [
  { transform: "none" },
  { transform: "scale(1.16) rotate(-4deg)", offset: 0.25 },
  { transform: "scale(0.96) rotate(3deg)", offset: 0.55 },
  { transform: "none" },
];

async function add({ button, photo, empty }) {
  const piece = findPiece(button.dataset.add);
  const page = location.href;
  if (!piece) return;
  await Promise.race([photo, wait(700)]);
  await flyToBag(piece, button);
  addPiece(piece.code);
  empty();
  const bag = $("[data-bag]");
  bag.animate(CATCH, { duration: 620, easing: "ease-out" });
  bag.classList.add("caught");
  setTimeout(() => bag.classList.remove("caught"), 900);
  if (!button.isConnected) return;
  if (button.closest(".card")) {
    // in the shop she goes on looking: the button says it is done
    const words = button.innerHTML;
    button.innerHTML = `<span>في الحقيبة</span>${icons.check}`;
    await wait(1700);
    button.innerHTML = words;
  } else {
    await wait(650);
    if (location.href === page) openBag(true);
  }
}

export function setupAdding() {
  let press = null;
  let held = false; // a long press has already done its work: the click that ends it does nothing

  const begin = (button) => {
    const mine = { button, photo: loadPhoto(button.dataset.add), empty: fill(button), wanted: false, down: true, full: false, done: false };
    press = mine;
    keepHeader(4);
    setTimeout(() => {
      mine.full = true;
      if (mine.down || mine.wanted) finish(mine);
    }, FILL_MS);
    return mine;
  };
  const finish = async (mine) => {
    if (mine.done) return;
    mine.done = true;
    held = mine.down && !mine.wanted;
    await add(mine).catch(() => {});
    mine.empty();
    if (press === mine) press = null;
  };
  const cancel = () => {
    if (!press || press.done || press.wanted) return;
    press.done = true;
    press.empty();
    press = null;
  };

  document.addEventListener("pointerdown", (event) => {
    held = false;
    const button = event.target.closest("[data-add]");
    if (button && !press && !scene.calm && !event.button) begin(button);
  });
  // the finger started to scroll, or left the button
  addEventListener("pointercancel", cancel);
  addEventListener("pointerup", ({ target }) => {
    if (!press) return;
    press.down = false;
    if (target.closest?.("[data-add]") !== press.button) cancel();
  });
  document.addEventListener("click", ({ target }) => {
    const button = target.closest("[data-add]");
    if (!button) return;
    if (scene.calm) {
      addPiece(button.dataset.add);
      openBag(true);
      return;
    }
    if (held) {
      held = false;
      return;
    }
    if (press && press.button !== button) return;
    const mine = press || begin(button);
    mine.wanted = true;
    if (mine.full) finish(mine);
  });
  // holding a finger down is part of the button, not a request for the phone's own menu
  document.addEventListener("contextmenu", (event) => event.target.closest("[data-add]") && event.preventDefault());
}

// ---------- the buy bar on phones ----------

let watcher = null;

/** On a piece's page the buy bar shows whenever the page's own buy button is off the screen. */
export function watchBuyButton() {
  watcher?.disconnect();
  const bar = $(".buybar");
  const button = $(".act .btn");
  if (!bar || !button) return;
  watcher = new IntersectionObserver(([{ isIntersecting }]) => {
    bar.classList.toggle("show", !isIntersecting);
    bar.inert = isIntersecting;
  });
  watcher.observe(button);
}
