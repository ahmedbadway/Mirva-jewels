/*
 * Putting a piece in the bag. The button fills with gold, the piece appears on a sheet of paper,
 * the sheet folds like a letter and flies into the bag in the header. One tap is enough;
 * a finger held down until the button is full does the same.
 */
import { addPiece, openBag } from "./bag.js";
import { asset, findPiece } from "./data/Catalog.js";
import { fill, FILL_MS } from "./fill.js";
import { icons } from "./icons.js";
import { keepHeader, scene } from "./scene.js";
import { $, clamp } from "./utils.js";

const FOLD_MS = 1050;
const FLY_MS = 780;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The sheet's photo, asked for while the button fills. */
function loadPhoto(code) {
  const piece = findPiece(code);
  const shot = piece?.cut || piece?.photos[0];
  if (!shot) return Promise.resolve();
  const image = new Image();
  image.src = asset(shot.src);
  return image.decode().catch(() => {});
}

/** Where the sheet appears: over the piece's photo when it is on screen, else above the button. */
function startPoint(button) {
  const photo = $(".fig", button.closest(".card") || $(".gal") || document.body);
  const box = photo?.getBoundingClientRect();
  const seen = box && box.bottom > 160 && box.top < innerHeight - 160 && box.right > 0 && box.left < innerWidth;
  const from = seen ? box : button.getBoundingClientRect();
  return {
    x: clamp(from.left + from.width / 2, 110, innerWidth - 110),
    y: clamp(from.top + from.height / 2 - (seen ? 0 : 170), 190, innerHeight - 160),
  };
}

function drawSheet(piece) {
  const shot = piece.cut || piece.photos[0];
  const sheet = document.createElement("div");
  sheet.className = "paper";
  sheet.setAttribute("aria-hidden", "true");
  const image = shot ? `<img src="${asset(shot.src)}" alt="" decoding="sync">` : "";
  sheet.innerHTML = `<div class="paper-y"><div class="paper-in">${["part-mid", "part-low", "part-top"]
    .map((part) => `<i class="${part}"><b>${image}</b><u></u></i>`)
    .join("")}</div></div>`;
  return sheet;
}

async function flyToBag(piece, button) {
  const from = startPoint(button);
  const sheet = drawSheet(piece);
  sheet.style.left = `${from.x}px`;
  sheet.style.top = `${from.y}px`;
  document.body.append(sheet);
  const inner = $(".paper-in", sheet);
  const ease = "cubic-bezier(0.5, 0, 0.2, 1)";
  const play = (el, frames, duration, options) => el.animate(frames, { duration, easing: ease, fill: "both", ...options });
  play(
    inner,
    [
      { opacity: 0, transform: "scale(0.7) rotateX(24deg)" },
      { opacity: 1, transform: "scale(1) rotateX(0deg)", offset: 0.3 },
      { opacity: 1, transform: "scale(0.92) rotateX(14deg) rotateZ(-5deg)" },
    ],
    FOLD_MS,
  );
  play($(".part-low", sheet), [{ transform: "rotateX(0deg)" }, { transform: "rotateX(176deg)" }], 420, { delay: 420 });
  play($(".part-top", sheet), [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-178deg)" }], 420, { delay: 630 });
  // halfway through its fold each part turns from the photo to the plain back of the paper
  for (const [part, delay] of [
    [".part-low", 420],
    [".part-top", 630],
  ]) {
    play($(`${part} u`, sheet), [{ opacity: 0 }, { opacity: 1 }], 1, { delay: delay + 205 });
    play($(`${part} b`, sheet), [{ opacity: 1 }, { opacity: 0 }], 1, { delay: delay + 205 });
  }
  await wait(FOLD_MS);
  const bag = $("[data-bag]").getBoundingClientRect();
  const dx = bag.left + bag.width / 2 - from.x;
  const dy = bag.top + bag.height / 2 - from.y;
  // sideways and upwards move on different curves, which bends the flight into an arc
  play(sheet, [{ transform: "none" }, { transform: `translateX(${dx}px)` }], FLY_MS, { easing: "cubic-bezier(0.45, 0, 0.75, 0.7)" });
  play(
    $(".paper-y", sheet),
    [
      { transform: "none" },
      { transform: `translateY(${dy < -200 ? dy * 0.35 + 34 : -50}px)`, offset: 0.4 },
      { transform: `translateY(${dy}px)` },
    ],
    FLY_MS,
    { easing: "ease-in-out" },
  );
  play(
    inner,
    [
      { transform: "scale(0.92) rotateX(14deg) rotateZ(-5deg)", opacity: 1 },
      { transform: `scale(0.5) rotateX(-18deg) rotateY(26deg) rotateZ(${dx < 0 ? -20 : 20}deg)`, opacity: 1, offset: 0.55 },
      { transform: `scale(0.1) rotateZ(${dx < 0 ? -34 : 34}deg)`, opacity: 0.9 },
    ],
    FLY_MS,
  );
  await wait(FLY_MS);
  sheet.remove();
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
