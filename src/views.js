// The pages, as HTML. waypoint() marks where the chain passes; heading() is a word it weaves through.
import Config from "./data/Config.js";
import { asset, categories, findPiece, products, reviewShots } from "./data/Catalog.js";
import { glyphSvg, glyphText } from "./chain/glyphs.js";
import { icons } from "./icons.js";
import { askAbout, GIFT_HELP, whatsappHref } from "./order.js";
import { headerLinks, menuDialog } from "./menu.js";
import { aboutHref, homeHref, pieceHref, shopHref } from "./router.js";
import { arabicNumber, bigPrice, esc, isWide } from "./utils.js";

const heading = (key, tag = "h2") =>
  `<${tag} class="gl" data-g="${key}"><span class="vh">${glyphText(key)}</span>${glyphSvg(key)}</${tag}>`;

/** x and y in % of the section; depth < 0 passes behind the pieces; sway = how freely it swings there. */
const waypoint = (x, y, depth = 0, sway = 1) =>
  `<i class="w" style="--x:${x}%;--y:${y}%" data-z="${depth}" data-k="${sway}"></i>`;

const lines = (...texts) => texts.map((t) => `<span class="ln"><span>${t}</span></span>`).join("");

const button = (href, text, { icon = "arrow", label = "", className = "" } = {}) =>
  `<a class="b2 ${className}" href="${esc(href)}" ${/^http/.test(href) ? 'target="_blank" rel="noopener"' : ""} ${
    label ? `aria-label="${esc(label)}"` : ""
  }><span>${text}</span>${icons[icon]}</a>`;

const priceOf = (piece) => (piece.available ? bigPrice(piece.price) : '<span class="sold">غير متاحة الآن</span>');

function photo(shot, { alt = "", eager = false, weave = false, sizes = "(max-width: 759px) 60vw, 30vw" } = {}) {
  return `<span class="fig" ${weave && shot.mask ? `data-mask="${asset(shot.mask)}"` : ""} style="aspect-ratio:${shot.w}/${shot.h}"><img src="${asset(shot.src)}" srcset="${asset(shot.srcSm)} 640w, ${asset(shot.src)} ${shot.w}w" sizes="${sizes}" alt="${esc(alt)}" width="${shot.w}" height="${shot.h}" ${eager ? "" : 'loading="lazy"'} decoding="async"></span>`;
}

const buyButton = (piece, text) => `<button class="btn" data-add="${esc(piece.code)}"><span>${text}</span>${icons.bag}</button>`;

const card = (piece) =>
  `<div class="card"><a href="${pieceHref(piece.code)}"><span class="pic">${star(piece, { small: true })}</span><span class="pn">${esc(piece.name.ar)}</span><span class="pr">${priceOf(piece)}${icons.arrow}</span></a>${
    piece.available ? buyButton(piece, "أضيفي").replace("<button", `<button aria-label="أضيفي ${esc(piece.name.ar)} إلى الحقيبة"`) : ""
  }</div>`;

/** A piece with no background, in its own light. inside: waypoints that thread the chain through it. */
function cutout(piece, { inside = "" } = {}) {
  const image = piece.cut || piece.photos[0];
  if (!image) return "";
  const threaded = inside && piece.cut?.mask;
  return `<a class="fig cut ${piece.cut ? "" : "photo"}" href="${pieceHref(piece.code)}" aria-label="${esc(piece.name.ar)}" ${
    threaded ? `data-mask="${asset(piece.cut.mask)}"` : ""
  } style="aspect-ratio:${image.w}/${image.h}"><span class="in"><img src="${asset(image.src)}" alt="${esc(piece.name.ar)}" width="${image.w}" height="${image.h}" decoding="async"></span>${threaded ? inside : ""}</a>`;
}

function footer() {
  const { instagram, tiktok, facebook } = Config.social;
  const social = [
    [instagram, "إنستجرام"],
    [tiktok, "تيك توك"],
    [facebook, "فيسبوك"],
  ].filter(([href]) => href);
  return `<footer>${waypoint(88, 2)}${heading("mirva", "div")}<nav class="fl" aria-label="روابط">${button(shopHref(), "كل القطع")}${button(whatsappHref(), "واتساب", { icon: "whatsapp" })}${social
    .map(([href, name]) => button(href, name, { icon: "out" }))
    .join(
      "",
    )}</nav><p>القاهرة. كل القطع مطلية بلون الذهب، وبعض الصور مولّدة بالذكاء الاصطناعي.</p><button class="b3" data-pause></button></footer>`;
}

const available = (codes) => codes.map(findPiece).filter((piece) => piece?.available);

// ---------- home ----------

function hero() {
  const wide = isWide();
  const [piece] = available([Config.home.hero]);
  const inside = wide
    ? waypoint(101, 50, -1, 0.2) +
      waypoint(62, 56, -1.3, 0) +
      waypoint(37, 53, -1.3, 0) +
      waypoint(24, 50, 1, 0) +
      waypoint(9, 52, 1.2, 0) +
      waypoint(-4, 68, 1, 0.2) +
      waypoint(20, 103, 0, 0.4)
    : waypoint(-7, 38, 1, 0.2) +
      waypoint(8, 47, 1.2, 0) +
      waypoint(24, 50, 1, 0) +
      waypoint(37, 52, -1.3, 0) +
      waypoint(60, 56, -1.3, 0) +
      waypoint(88, 66, -1.3, 0) +
      waypoint(103, 82, -0.6, 0.2);
  return `<section class="hero">${waypoint(104, -4)}${heading("mirva", "h1")}<div class="tx"><p>${lines("حُلي بلون الذهب.", "قطعة واحدة تكفي.")}</p>${button(shopHref(), "كل القطع", { className: "fill" })}</div>${
    wide ? "" : waypoint(3, 50, 0, 0.3)
  }${piece ? cutout(piece, { inside }) : ""}${wide ? "" : waypoint(92, 99, 0, 0.6)}</section>`;
}

// the chain's way around each of the featured pieces: before the photo, after it
const FEATURE_WAYS = {
  wide: [
    [waypoint(56, 14) + waypoint(66, 42, -1), waypoint(80, 70, -1) + waypoint(50, 86, 0)],
    [waypoint(46, 10) + waypoint(34, 40, -1), waypoint(20, 64, -1) + waypoint(50, 88, 0)],
  ],
  phone: [
    [
      waypoint(93, 15) + waypoint(88, 34, 0) + waypoint(70, 46, -1, 0.4),
      waypoint(18, 60, -1, 0.4) + waypoint(6, 74) + waypoint(7, 96),
    ],
    [
      waypoint(10, 14) + waypoint(12, 32) + waypoint(34, 46, -1, 0.4),
      waypoint(70, 62, -1, 0.4) + waypoint(93, 73) + waypoint(94, 96),
    ],
  ],
};

function featured(piece, index) {
  const [before, after] = FEATURE_WAYS[isWide() ? "wide" : "phone"][index % 2];
  return `<section class="ft ${index % 2 ? "l" : "r"}">${before}${cutout(piece)}${after}<div class="tx"><h2>${lines(esc(piece.name.ar))}</h2><p>${lines(esc(piece.description.ar))}</p><span class="pr">${bigPrice(piece.price)}</span><div class="row">${buyButton(piece, "أضيفي")}${button(pieceHref(piece.code), "التفاصيل", { label: `تفاصيل ${piece.name.ar}` })}</div></div></section>`;
}

const howMany = (n) =>
  n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتان" : `${arabicNumber(n)} ${n <= 10 ? "قطع" : "قطعة"}`;

function categoryList() {
  const wide = isWide();
  const rows = categories.map(({ name, slug, items }) => {
    const piece = items.find((p) => p.cut) || items[0];
    return `<li><a href="${shopHref(slug)}"><span class="pic">${star(piece, { small: true, named: false })}</span><span class="pn">${esc(name)}</span><span class="n">${howMany(items.length)}${icons.arrow}</span></a></li>`;
  });
  return `<section class="cat">${wide ? waypoint(70, 4) : waypoint(50, 3) + waypoint(92, 9)}${heading("qita")}<ul>${rows.join("")}</ul>${
    wide ? waypoint(2.5, 55) + waypoint(2, 97) : waypoint(2, 50, -1, 0.3) + waypoint(2, 75, -1, 0.3) + waypoint(6, 100, -1)
  }</section>`;
}

function house() {
  const wide = isWide();
  const [piece] = available([Config.home.house]);
  return `<section class="dar">${wide ? waypoint(40, 3) + waypoint(90, 8) : waypoint(60, 4) + waypoint(97, 8)}${heading("dar")}${
    wide ? waypoint(48, 30) + waypoint(36, 42, -1) : waypoint(5, 28) + waypoint(4, 40, 0, 0.4)
  }<p class="big">${lines("قبل عامين", "بدأنا نختار.")}</p>${wide ? "" : waypoint(6, 48, 0, 0.4) + waypoint(30, 58, -1, 0.4)}${piece ? cutout(piece) : ""}${
    wide ? waypoint(20, 72, -1) + waypoint(46, 84) : waypoint(70, 72, -1, 0.4) + waypoint(93, 80)
  }<div class="p2"><p>${lines("نختار القليل، ونختاره بعناية.")}</p>${button(aboutHref, "حكايتنا")}</div>${
    wide ? waypoint(70, 97) : waypoint(94, 100)
  }</section>`;
}

function evening() {
  const pieces = available(Config.home.evening).filter((piece) => piece.cut);
  if (!pieces.length) return "";
  const slides = pieces.map((piece, i) => {
    const { src, w, h } = piece.cut;
    // tall pieces are limited by height, wide ones by width
    const shape = h / w > 1.6 ? "tall" : h / w > 1.2 ? "mid" : "";
    return `<a class="sl ${shape}" href="${pieceHref(piece.code)}" style="z-index:${i}"><span class="im"><img src="${asset(src)}" alt="${esc(piece.name.ar)}" loading="lazy" width="${w}" height="${h}"></span><span class="cp"><span class="nm">${esc(piece.name.ar)}</span><span class="pr">${bigPrice(piece.price)}</span><span class="b2"><span>التفاصيل</span>${icons.arrow}</span></span></a>`;
  });
  // the chain leaves on one side and comes back on the other, out of sight behind the slides
  return `<section class="eve" data-dark><div class="top">${heading("masaa")}<p>${lines("قطعة تُرى من بعيد.")}</p>${waypoint(-6, 80)}${waypoint(-22, 101, 0, 0.2)}</div><div class="stg" style="height:${100 + 92.5 * (pieces.length - 1)}svh"><div class="stk">${slides.join("")}</div>${waypoint(-25, 20, -1, 0)}${waypoint(-25, 45, -1, 0)}${waypoint(125, 65, -1, 0)}${waypoint(125, 96, -1, 0)}</div></section>`;
}

export const DEFAULT_BUDGET = Config.giftBudgets[1] ?? Config.giftBudgets[0];

export const giftCards = (budget) =>
  products
    .filter((p) => p.available && p.price <= budget)
    .sort((a, b) => b.price - a.price)
    .slice(0, 4)
    .map((piece) => card(piece))
    .join("");

const gift = () =>
  `<section class="gift" id="gift">${waypoint(112, 2, 0, 0.2)}${waypoint(99, 7)}${heading("hadeya")}${waypoint(5, 33)}<p class="big">${lines("لا تعرف ما يناسبها؟", "ابدأ بالميزانية.")}</p><div class="chips" role="group" aria-label="الميزانية">${Config.giftBudgets
    .map((b) => `<button data-budget="${b}" aria-pressed="${b === DEFAULT_BUDGET}">حتى ${arabicNumber(b)}</button>`)
    .join(
      "",
    )}</div><div class="rs" data-gifts>${giftCards(DEFAULT_BUDGET)}</div><p class="ask">${button(whatsappHref(GIFT_HELP), "اسألنا، ونختار معك", { icon: "whatsapp" })}</p>${waypoint(2, 60, -1, 0.2)}${waypoint(3, 97)}</section>`;

const reviews = () =>
  reviewShots.length
    ? `<section class="shots"><h2>من رسائل واتساب</h2><div class="rs">${reviewShots.map((shot) => photo(shot, { alt: "رسالة من عميلة على واتساب" })).join("")}</div></section>`
    : "";

const STEPS = [
  ["تختارين القطعة", "وتضيفينها إلى الحقيبة."],
  ["نؤكد الطلب معكِ", "برسالة على واتساب، قبل أي دفع."],
  ["نوصّلها إليكِ", "إلى كل المحافظات. والدفع بإنستاباي."],
];

const ordering = () =>
  `<section class="ord" id="order">${waypoint(60, 4)}${waypoint(95, 9)}${heading("talab")}${waypoint(5, 38)}<ol>${STEPS.map(([title, text], i) => `<li><i>${arabicNumber(i + 1)}</i><b>${title}</b><small>${text}</small></li>`).join("")}</ol>${
    isWide() ? waypoint(2, 70) : waypoint(2, 66, -1, 0.3)
  }${isWide() ? waypoint(8, 105, -1) : waypoint(8, 102, -1)}</section>`;

const home = () =>
  hero() +
  available(Config.home.featured).map(featured).join("") +
  categoryList() +
  house() +
  evening() +
  gift() +
  reviews() +
  ordering() +
  footer();

// ---------- the story ----------

const STORY = [
  ["نختار القليل", "لا نعرض كل ما نجده. نختار القطعة التي تكفي وحدها."],
  ["نفحصها في الضوء", "كل قطعة نراجعها قبل أن تصل إليكِ، وما فيه عيب لا يُباع."],
  ["ونبقى معكِ", "بعد الشراء أيضًا. رسالة على واتساب، ونرد عليكِ."],
];

function chapter([title, text], index, piece) {
  const [before, after] = FEATURE_WAYS[isWide() ? "wide" : "phone"][index % 2];
  return `<section class="ft ${index % 2 ? "l" : "r"}">${before}${piece ? cutout(piece) : ""}${after}<div class="tx"><h2>${lines(title)}</h2><p>${text}</p></div></section>`;
}

function about() {
  const wide = isWide();
  const [piece] = available([Config.home.house]);
  const pieces = available(Config.home.about);
  return `<section class="dar first">${waypoint(104, -2)}${heading("dar", "h1")}${
    wide ? waypoint(48, 42) + waypoint(36, 56, -1) : waypoint(5, 36) + waypoint(4, 46, 0, 0.4)
  }<p class="big">${lines("قبل عامين", "بدأنا نختار.")}</p>${wide ? "" : waypoint(6, 54, 0, 0.4) + waypoint(30, 68, -1, 0.4)}${piece ? cutout(piece) : ""}${
    wide ? waypoint(24, 84, -1) + waypoint(50, 99) : waypoint(70, 86, -1, 0.4) + waypoint(93, 99)
  }</section>${STORY.map((part, i) => chapter(part, i, pieces[i])).join("")}<section class="more">${waypoint(98, 26, 0, 0.3)}${waypoint(98, 66, 0, 0.3)}<p class="big">${lines("والباقي", "تحكيه القطع.")}</p><div class="row">${button(shopHref(), "كل القطع", { className: "fill" })}${button(whatsappHref(), "كلمينا", { icon: "whatsapp" })}</div>${waypoint(98, 99, 0, 0.3)}</section>${footer()}`;
}

// ---------- shop, one piece, wrong link ----------

function shop({ category }) {
  const items = category ? category.items : products;
  const chip = (href, name, current) => `<a href="${href}" ${current ? 'aria-current="page"' : ""}>${esc(name)}</a>`;
  return `<section class="shop">${waypoint(104, -2)}${heading("qita", "h1")}${waypoint(4, isWide() ? 22 : 16)}<div class="chips" role="navigation" aria-label="الأقسام">${chip(shopHref(), "الكل", !category)}${categories
    .map((c) => chip(shopHref(c.slug), c.name, c === category))
    .join(
      "",
    )}</div><div class="grid" data-weave>${items.map((piece) => card(piece)).join("")}</div></section>${footer()}`;
}

const spinView = ({ spin, name }) =>
  `<span class="fig spin" data-spin="${asset(spin.base)}" data-frames="${spin.frames}" style="aspect-ratio:${spin.w}/${spin.h}"><img src="${asset(spin.base)}01.webp" alt="${esc(name.ar)}، اسحبي لتدويرها" draggable="false" width="${spin.w}" height="${spin.h}"></span>`;

const FACTS = [
  ["phone", "إنستاباي", "بعد التأكيد"],
  ["truck", "توصيل لكل", "المحافظات"],
  ["shine", "مطلي", "بلون الذهب"],
];

/** The piece alone, as large as it fits: the empty edges of its cut-out are left out. */
function star({ cut, photos, name }, { small = false, named = true } = {}) {
  const image = cut || photos[0];
  if (!image) return "";
  const { x, y, w, h } = cut?.box || { x: 0, y: 0, w: image.w, h: image.h };
  const part = (n) => `${(n * 100).toFixed(2)}%`;
  return `<span class="fig cut star ${cut ? "" : "photo"}" style="--ratio:${(w / h).toFixed(4)}"><img src="${asset(small ? image.srcSm : image.src)}" alt="${named ? esc(name.ar) : ""}" width="${image.w}" height="${image.h}" ${small ? 'loading="lazy"' : ""} decoding="async" style="width:${part(image.w / w)};left:${part(-x / w)};top:${part(-y / h)}"></span>`;
}

function piecePage({ piece }) {
  const wide = isWide();
  const near = products
    .filter((p) => p !== piece && p.available)
    .sort(
      (a, b) =>
        (b.category.ar === piece.category.ar) - (a.category.ar === piece.category.ar) ||
        Math.abs(a.price - piece.price) - Math.abs(b.price - piece.price),
    )
    .slice(0, 4);
  // the piece alone is already at the top: here the photos of it worn come first
  const gallery = [...piece.photos.slice(1), ...piece.photos.slice(0, 1)].map((shot) =>
    photo(shot, { alt: piece.name.ar, sizes: "(max-width: 759px) 90vw, 36vw" }),
  );
  if (piece.spin) gallery.unshift(spinView(piece));
  return `<section class="item">${
    wide
      ? waypoint(98, -2, 0, 0.3) + waypoint(98, 30, 0, 0.3) + waypoint(98, 60, 0, 0.3)
      : waypoint(2.6, -2, 0, 0.08) + waypoint(2.6, 20, 0, 0.08) + waypoint(2.6, 45, 0, 0.08)
  }<div class="stage-lit"><h1>${lines(esc(piece.name.ar))}</h1>${star(piece)}<p class="about">${esc(piece.description.ar)}</p></div><ul class="facts">${FACTS.map(([icon, ...text]) => `<li>${icons[icon]}<span>${text.join(" <br>")}</span></li>`).join("")}</ul><div class="buybar"><span class="pr">${priceOf(piece)}</span>${piece.available ? buyButton(piece, "أضيفي إلى الحقيبة") : ""}</div><div class="ask">${button(whatsappHref(askAbout(piece)), "اسألينا عنها", { icon: "whatsapp" })}</div>${
    gallery.length
      ? `<h2 class="near">من قريب</h2><div class="gal" tabindex="0" aria-label="صور القطعة">${gallery.join("")}</div>`
      : ""
  }${
    wide
      ? waypoint(98, 88, 0, 0.3) + waypoint(84, 99)
      : waypoint(2.6, 70, 0, 0.08) + waypoint(2.6, 88, 0, 0.08) + waypoint(6, 99)
  }</section><section class="also">${waypoint(60, 8)}${waypoint(95, 16, 0, 0.5)}<h2>قطع قريبة منها</h2><div class="rs">${near.map((p) => card(p)).join("")}</div>${waypoint(97, 96, 0, 0.3)}</section>${footer()}`;
}

const missing = () =>
  `<section class="missing">${waypoint(104, -2)}<h1>${lines("هذه الصفحة غير موجودة.")}</h1>${button(shopHref(), "كل القطع", { className: "fill" })}${waypoint(96, 60)}${waypoint(90, 99)}</section>${footer()}`;

export const shell = () =>
  `<header><button class="hb menu-open" data-menu aria-haspopup="dialog">${icons.menu}<span>القائمة</span></button>${headerLinks()}<a class="lg" href="${homeHref}" aria-label="ميرفا، الرئيسية">${glyphSvg("mirva")}</a><button class="hb" data-bag aria-haspopup="dialog">${icons.bag}<span class="bl">الحقيبة</span><span data-bag-count aria-live="polite"></span></button></header><main id="app"></main><div id="lay" aria-hidden="true"><canvas></canvas></div><div id="sheet" role="dialog" aria-modal="true" aria-label="الحقيبة"><div class="sheet-back" data-close></div><div class="sheet-panel"></div></div>${menuDialog()}`;

export const views = { home, about, shop, piece: piecePage, missing };
