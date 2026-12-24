// The bag: kept in localStorage, drawn in a sheet, sent as one WhatsApp message.
import Config from "./data/Config.js";
import { asset, findPiece } from "./data/Catalog.js";
import { icons } from "./icons.js";
import { orderMessage, whatsappHref } from "./order.js";
import { shopHref } from "./router.js";
import { $, $$, arabicNumber, esc, readStore, writeStore } from "./utils.js";

const KEY = "mirva.bag";
let bag = readStore(KEY) || {};
let lastFocus = null;

export const sheet = { target: 0 };

const lines = () =>
  Object.keys(bag)
    .map((code) => ({ piece: findPiece(code), count: bag[code] }))
    .filter(({ piece }) => piece?.available);

const row = ({ piece, count }) => {
  const { cut } = piece;
  const image = cut?.src || piece.photos[0]?.srcSm;
  return `
  <div class="bag-row">
    ${image ? `<img class="${cut ? "" : "photo"}" src="${asset(image)}" alt="">` : "<span></span>"}
    <div><b>${esc(piece.name.ar)}</b><span class="pr">${arabicNumber(piece.price * count)}</span>
      <div class="count">
        <button data-count="${esc(piece.code)}" data-by="1" aria-label="زيادة العدد">+</button>
        <span>${arabicNumber(count)}</span>
        <button data-count="${esc(piece.code)}" data-by="-1" aria-label="إنقاص العدد">−</button>
      </div>
    </div>
  </div>`;
};

const AFTER = ["نؤكد الطلب وقيمة التوصيل معكِ", "تدفعين بإنستاباي", "نوصّلها إليكِ"];

export function drawBag() {
  const items = lines();
  const pieces = items.reduce((sum, { count }) => sum + count, 0);
  const total = items.reduce((sum, { piece, count }) => sum + piece.price * count, 0);
  $("[data-bag-count]").textContent = pieces ? arabicNumber(pieces) : "";
  $(".sheet-panel").innerHTML = `<h2>الحقيبة<button data-close>إغلاق</button></h2>${
    items.length
      ? `${items.map(row).join("")}
        <div class="total"><span>المجموع<small>من غير التوصيل</small></span><span class="pr"><b>${arabicNumber(total)}</b> جنيه</span></div>
        <a class="btn" target="_blank" rel="noopener" href="${esc(whatsappHref(orderMessage(items)))}"><span>إرسال الطلب على واتساب</span>${icons.whatsapp}</a>
        <div class="after"><h3>وبعدها؟</h3><ol>${AFTER.map((step, i) => `<li><i>${arabicNumber(i + 1)}</i>${step}</li>`).join("")}</ol></div>`
      : `<p class="empty">لم تختاري شيئًا بعد.</p><a class="btn" href="${shopHref()}" data-close><span>كل القطع</span>${icons.arrow}</a>`
  }`;
}

function change(code, by) {
  const next = Math.min(Config.maxQuantity, (bag[code] || 0) + by);
  if (next < 1) delete bag[code];
  else bag[code] = next;
  writeStore(KEY, bag);
  drawBag();
}

export const addPiece = (code) => change(code, 1);

export function openBag(open) {
  if (!!sheet.target === open) return;
  sheet.target = open ? 1 : 0;
  $("#app").inert = open;
  if (open) {
    lastFocus = document.activeElement;
    $("#sheet").style.visibility = "visible";
    setTimeout(() => $(".sheet-panel button")?.focus({ preventScroll: true }), 50);
  } else {
    lastFocus?.focus?.({ preventScroll: true });
  }
}

export function setupBag() {
  document.addEventListener("click", ({ target }) => {
    if (target.closest("[data-bag]")) openBag(true);
    if (target.closest("[data-close]")) openBag(false);
    const step = target.closest("[data-count]");
    if (step) {
      const { count, by } = step.dataset;
      change(count, Number(by));
      ($(`[data-count="${CSS.escape(count)}"][data-by="${by}"]`) || $(".sheet-panel button")).focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!sheet.target) return;
    if (event.key === "Escape") openBag(false);
    if (event.key !== "Tab") return;
    const stops = $$(".sheet-panel a, .sheet-panel button");
    const from = event.shiftKey ? stops[0] : stops.at(-1);
    if (document.activeElement === from) {
      event.preventDefault();
      (event.shiftKey ? stops.at(-1) : stops[0]).focus();
    }
  });
  // another tab changed the bag
  addEventListener("storage", (event) => {
    if (event.key !== KEY) return;
    bag = readStore(KEY) || {};
    drawBag();
  });
  drawBag();
}
