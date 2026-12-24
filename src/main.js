import "./styles.css";
import "./shell.js"; // first: the modules below read its elements as they load
import Lenis from "lenis";
import { setupAdding } from "./addToBag.js";
import { openBag, setupBag, sheet } from "./bag.js";
import { asset, products } from "./data/Catalog.js";
import { TEXTS } from "./data/Texts.js";
import { fill, FILL_MS } from "./fill.js";
import { closeMenu, markPage, setupMenu } from "./menu.js";
import { currentRoute, isInternal, moveOldLinks, routeOf } from "./router.js";
import { enterPage, keepHeader, measure, scene, tick } from "./scene.js";
import { $, $$ } from "./utils.js";
import { giftCards, views } from "./views.js";

const app = $("#app");
const finePointer = matchMedia("(pointer: fine)").matches;
const lenis = !scene.calm && finePointer ? new Lenis({ lerp: 0.11, autoRaf: false }) : null;
const scrollPositions = {};
let route = null;

const labelPause = () => {
  document.body.classList.toggle("calm", scene.calm);
  for (const button of $$("[data-pause]")) button.textContent = scene.calm ? "تشغيل الحركة" : "إيقاف الحركة";
};

const titleOf = ({ page, piece }) =>
  ({ home: TEXTS.homeTitle, about: TEXTS.aboutTitle, shop: TEXTS.shopTitle, missing: TEXTS.notFoundTitle })[page] || `${piece.name.ar} | ميرفا`;

/** Where a part of the page starts: /#gift opens on the gift section, under the header. */
const sectionTop = (id) => {
  const el = id && document.getElementById(id);
  return el && app.contains(el) ? el.getBoundingClientRect().top + scrollY + innerHeight * 0.06 : 0;
};

function scrollToSection(id) {
  const y = sectionTop(id);
  keepHeader(1.8);
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else scrollTo({ top: y, behavior: scene.calm ? "instant" : "smooth" });
}

function render({ restore = false, fromPhoto = null } = {}) {
  route = currentRoute();
  app.innerHTML = views[route.page](route);
  document.body.className = route.page;
  document.title = titleOf(route);
  markPage(route.page);
  labelPause();
  const y = restore ? scrollPositions[route.key] || 0 : sectionTop(route.section);
  // a wheel scroll still gliding must not carry on in the new page
  lenis?.stop();
  lenis?.start();
  scrollTo({ top: y, behavior: "instant" });
  lenis?.resize();
  lenis?.scrollTo(y, { immediate: true, force: true });
  enterPage(fromPhoto);
}

function rememberScroll() {
  if (route) scrollPositions[route.key] = scrollY;
}

// ---------- links ----------

/** The photo a tap started from, when it can travel to the next page. */
function tappedPhoto(link) {
  const image = $("img", link);
  if (link.closest(".sl") || !image || !link.pathname.includes("/product/")) return null;
  // outside the cards a cut-out keeps its empty edges: the piece is about 0.7 of the width
  const star = $(".star", link);
  const { left, top, width, height } = (star || image).getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2, w: width * (star ? 1 : 0.7) };
}

/** The first photos of the page a link opens. */
function firstPhotos(link) {
  const url = new URL(link.href);
  const { page, piece, category } = routeOf(url);
  if (page === "shop") return (category?.items || products).slice(0, 4).map((p) => p.photos[0]);
  return piece ? piece.photos.slice(0, 1) : [];
}

const LOADING = { least: FILL_MS, most: 1600 };
let loading = null;

/** A pressed button fills while the next page's photos arrive, then the page opens. */
async function fillButton(button, link) {
  const empty = fill(button);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const photos = firstPhotos(link)
    .filter(Boolean)
    .map((shot) => {
      const image = new Image();
      image.src = asset(shot.srcSm);
      return image.decode().catch(() => {});
    });
  await Promise.all([wait(LOADING.least), Promise.race([Promise.all(photos), wait(LOADING.most)])]);
  empty();
}

document.addEventListener("click", async (event) => {
  const link = event.target.closest("a[href]");
  if (!link || !isInternal(link)) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (loading) return;
  const button = link.matches(".b2") ? link : $(".b2", link);
  if (button && app.contains(button) && !scene.calm) {
    const mine = (loading = {});
    await fillButton(button, link);
    // the visitor went back or elsewhere while it was filling
    if (loading !== mine) return;
    loading = null;
  }
  const fromPhoto = tappedPhoto(link);
  rememberScroll();
  openBag(false);
  closeMenu();
  // another part of the page already open: go there, without drawing the page again
  if (route.page === "home" && link.pathname === location.pathname) {
    history.replaceState(null, "", link.href);
    scrollToSection(link.hash.slice(1));
    return;
  }
  if (link.href !== location.href) history.pushState(null, "", link.href);
  render({ fromPhoto });
});

history.scrollRestoration = "manual";
addEventListener("popstate", () => {
  loading = null;
  rememberScroll();
  openBag(false);
  closeMenu();
  render({ restore: true });
});

// ---------- small controls ----------

document.addEventListener("click", ({ target }) => {
  const budget = target.closest("[data-budget]");
  if (budget) {
    for (const button of $$("[data-budget]")) button.setAttribute("aria-pressed", button === budget);
    const list = $("[data-gifts]");
    list.innerHTML = giftCards(Number(budget.dataset.budget));
    list.scrollLeft = 0;
    measure();
  }
  if (target.closest("[data-pause]")) {
    scene.calm = !scene.calm;
    labelPause();
  }
});

// a ripple where the finger presses
document.addEventListener(
  "pointerdown",
  (event) => {
    const button = event.target.closest(".btn, .b2, .b3, .hb, .chips > *");
    if (!button) return;
    const box = button.getBoundingClientRect();
    const ripple = document.createElement("i");
    ripple.className = "ripple";
    ripple.style.cssText = `left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;--d:${Math.max(box.width, box.height) * 2.2}px`;
    button.append(ripple);
    setTimeout(() => ripple.remove(), 700);
  },
  { passive: true },
);

// 360° view: drag to turn the piece
document.addEventListener("pointerdown", (event) => {
  const view = event.target.closest("[data-spin]");
  if (!view) return;
  const image = $("img", view);
  const frames = Number(view.dataset.frames);
  const start = Number(view.dataset.at || 0);
  const turn = ({ clientX }) => {
    const moved = Math.round(((clientX - event.clientX) / view.clientWidth) * frames);
    const at = (((start + moved) % frames) + frames) % frames;
    view.dataset.at = at;
    image.src = `${view.dataset.spin}${String(at + 1).padStart(2, "0")}.webp`;
  };
  const stop = () => removeEventListener("pointermove", turn);
  addEventListener("pointermove", turn);
  addEventListener("pointerup", stop, { once: true });
  addEventListener("pointercancel", stop, { once: true });
});

// ---------- start ----------

setupBag();
setupAdding();
setupMenu();
moveOldLinks();
// Nothing may hold this back: a stalled font or a phone without WebGL still gets the whole page.
render();
document.fonts?.ready.then(measure);

let lastWidth = innerWidth;
addEventListener("resize", () => {
  // a phone's address bar sliding away is not a new layout
  const barMoved = innerWidth === lastWidth && Math.abs(innerHeight - scene.height) < 140;
  if (barMoved && !finePointer) return;
  const layoutChanged = lastWidth >= 760 !== innerWidth >= 760;
  lastWidth = innerWidth;
  if (layoutChanged) {
    rememberScroll();
    render({ restore: true });
  } else {
    measure();
  }
});
new ResizeObserver(() => {
  if (Math.abs(document.documentElement.scrollHeight - innerHeight - scene.maxY) > 3) measure();
}).observe(app);

let previous = performance.now();
let time = 0;
requestAnimationFrame(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - previous) / 1000, 0.06);
  previous = now;
  if (document.hidden) return;
  if (!sheet.target) lenis?.raf(now);
  time += dt;
  tick(time, dt);
});

// The chain comes last: the page is readable before three.js arrives, and without WebGL.
async function startChain() {
  const { Chain } = await import("./chain/Chain.js");
  const chain = new Chain($("#lay canvas"));
  await Promise.all($$(".cut[data-mask]").map((el) => chain.load(el.dataset.mask).ready));
  scene.chain = chain;
  measure();
}

startChain()
  .catch((error) => console.warn("The page runs without its chain:", error))
  .finally(() => {
    document.documentElement.dataset.ready = "";
  });
