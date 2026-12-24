// The site's pages and the menu: a row in the header on wide screens, a small glass card on phones.
import { icons } from "./icons.js";
import { whatsappHref } from "./order.js";
import { aboutHref, homeHref, sectionHref, shopHref } from "./router.js";
import { $, $$, esc } from "./utils.js";

const LINKS = [
  ["home", homeHref, "عننا"],
  ["shop", shopHref(), "مجموعتنا"],
  ["about", aboutHref, "حكايتنا"],
  ["gift", sectionHref("gift"), "لمن تحب"],
  ["order", sectionHref("order"), "توصلك إزاي؟"],
];

const link = ([page, href, name]) => `<a href="${href}" data-page="${page}"><span>${name}</span></a>`;

export const headerLinks = () => `<nav class="links" aria-label="صفحات الموقع">${LINKS.map(link).join("")}</nav>`;

export const menuDialog = () =>
  `<dialog id="menu" tabindex="-1" autofocus aria-label="القائمة"><nav aria-label="القائمة"><ul>${LINKS.map((item) => `<li>${link(item)}</li>`).join("")}</ul></nav><a class="wa" href="${esc(whatsappHref())}" target="_blank" rel="noopener"><span>واتساب</span>${icons.whatsapp}</a></dialog>`;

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
  let openedAt = 0;
  document.addEventListener("click", ({ target }) => {
    if (target.closest("[data-menu]")) {
      openedAt = scrollY;
      menu.showModal();
    }
    // the page around the card
    else if (target === menu) menu.close();
  });
  // scrolling the page puts the card away
  addEventListener("scroll", () => menu.open && Math.abs(scrollY - openedAt) > 60 && menu.close(), { passive: true });
  // a finger needs no focus ring left on the button; the keyboard does
  let byKeyboard = false;
  addEventListener("keydown", () => (byKeyboard = true), true);
  addEventListener("pointerdown", () => (byKeyboard = false), true);
  menu.addEventListener("close", () => byKeyboard || document.activeElement?.blur());
  // turning the phone or widening the window brings the header's own links back
  matchMedia("(min-width: 1200px)").addEventListener("change", ({ matches }) => matches && menu.close());
}
