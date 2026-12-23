// The site's pages and the menu: a row in the header on wide screens, a full black page on phones.
import Config from "./data/Config.js";
import { categories } from "./data/Catalog.js";
import { icons } from "./icons.js";
import { whatsappHref } from "./order.js";
import { aboutHref, homeHref, sectionHref, shopHref } from "./router.js";
import { $, $$, esc } from "./utils.js";

const LINKS = [
  ["home", homeHref, "الرئيسية"],
  ["shop", shopHref(), "القطع"],
  ["about", aboutHref, "الدار"],
  ["gift", sectionHref("gift"), "هدية"],
  ["order", sectionHref("order"), "طريقة الطلب"],
];

const link = ([page, href, name]) => `<a href="${href}" data-page="${page}"><span>${name}</span></a>`;

export const headerLinks = () => `<nav class="links" aria-label="صفحات الموقع">${LINKS.map(link).join("")}</nav>`;

const kinds = () =>
  `<span class="kinds">${categories.map((c) => `<a href="${shopHref(c.slug)}">${esc(c.name)}</a>`).join("")}</span>`;

export function menuDialog() {
  const { instagram, tiktok, facebook } = Config.social;
  const social = [
    [instagram, "إنستجرام"],
    [tiktok, "تيك توك"],
    [facebook, "فيسبوك"],
  ].filter(([href]) => href);
  const rows = LINKS.map((item) => `<li>${link(item)}${item[0] === "shop" ? kinds() : ""}</li>`);
  return `<dialog id="menu" tabindex="-1" autofocus aria-label="القائمة"><div class="menu-top"><button class="hb" data-menu-close>${icons.close}<span>إغلاق</span></button></div><nav aria-label="القائمة"><ul>${rows.join("")}</ul></nav><div class="menu-end"><a class="btn" href="${esc(whatsappHref())}" target="_blank" rel="noopener"><span>كلمينا على واتساب</span>${icons.whatsapp}</a><p>${social
    .map(([href, name]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${name}</a>`)
    .join("")}</p></div></dialog>`;
}

/** Marks the page the visitor is on, in both places. */
export function markPage(page) {
  const current = page === "piece" ? "shop" : page;
  for (const el of $$("[data-page]"))
    if (el.dataset.page === current) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
}

export const closeMenu = () => $("#menu").close();

export function setupMenu() {
  const menu = $("#menu");
  document.addEventListener("click", ({ target }) => {
    if (target.closest("[data-menu]")) menu.showModal();
    if (target.closest("[data-menu-close]")) menu.close();
  });
  // a finger needs no focus ring left on the button; the keyboard does
  let byKeyboard = false;
  addEventListener("keydown", () => (byKeyboard = true), true);
  addEventListener("pointerdown", () => (byKeyboard = false), true);
  menu.addEventListener("close", () => byKeyboard || document.activeElement?.blur());
  // turning the phone or widening the window brings the header's own links back
  matchMedia("(min-width: 1200px)").addEventListener("change", ({ matches }) => matches && menu.close());
}
