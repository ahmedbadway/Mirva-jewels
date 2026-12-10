#!/usr/bin/env node
/**
 * Prerender.mjs: runs after `vite build` (part of `npm run build`).
 *
 * Writes one HTML file per page, so every page is a real URL that GitHub Pages answers with
 * status 200, carrying its own title, description, canonical link, link preview and structured
 * data. Search engines and WhatsApp / Facebook previews read these without running JavaScript;
 * the app then renders the page as usual. Also writes:
 *   404.html      the app's not-found page for any other path (status 404, noindex)
 *   sitemap.xml   every page and product photo, to submit in Google Search Console
 *   robots.txt    only on a custom domain (crawlers read it at the domain root only)
 * Arabic, the site's default language, is what goes into the files.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import Config from "../src/data/Config.js";
import { CARD_SIZES, GALLERY_SIZES, NAV_LOGO_SIZES, logoSrcSet, photoSrcSet } from "../src/utils/ImageSets.js";

const DIST = "dist";
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const products = readJson("src/data/generated/products.json");
const reviews = readJson("src/data/generated/reviews.json");
const media = readJson("src/data/generated/media.json");
const ar = readJson("src/i18n/ar.json");

const base = process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, "")}/` : "/";
// SITE_URL (from the deploy workflow) already ends with the base path: https://user.github.io/Repo
const site = (process.env.SITE_URL || "").replace(/\/$/, "");
/** Absolute URL in production; base-relative in a local build. */
const url = (path = "") => (site ? `${site}/${path}` : `${base}${path}`);
const href = (path = "") => `${base}${path}`;
const productPath = (p) => `product/${encodeURIComponent(p.code)}/`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const price = (v) => (typeof v === "number" ? `${nf.format(v)} ${ar.price.currency}` : "");
const brandAr = ar.brand.name;
const wa = Config.whatsapp ? `https://wa.me/${String(Config.whatsapp).replace(/\D/g, "")}` : "";
// The page's main photo is drawn by the app, so the browser would only ask for it once the
// script has run. A preload in the HTML fetches it alongside the script instead.
const photoPreload = (photo, sizes) =>
  photo ? `<link rel="preload" as="image" type="image/webp" imagesrcset="${photoSrcSet(photo, base)}" imagesizes="${sizes}" fetchpriority="high" />` : "";
// The shop opens on "all", grouped in category order, so its first card is the first product
// that has a category (pages/ShopPage.jsx GROUPS), or simply the first product when none has one.
const firstCard = products.find((p) => p.category.ar || p.category.en) || products[0];
// reviews are indexed once a real screenshot exists, not while the marked samples stand in
const realReviews = reviews.some((r) => !r.sample);

const template = readFileSync(join(DIST, "index.html"), "utf8");
if (template.includes('rel="canonical"')) {
  throw new Error("Prerender: dist/index.html is already prerendered. Run `npm run build` (vite build first).");
}

// ---------- Structured data (schema.org) ----------
const STORE_ID = url("#store");
const social = Object.values(Config.social || {}).filter(Boolean);
const store = {
  "@type": "OnlineStore",
  "@id": STORE_ID,
  name: Config.brandName,
  alternateName: brandAr,
  url: url(),
  description: ar.meta.description,
  ...(media.logo ? { logo: url("generated/logo.png") } : {}),
  ...(media.og ? { image: url(media.og) } : {}),
  ...(Config.email ? { email: Config.email } : {}),
  ...(Config.phone ? { telephone: Config.phone } : {}),
  ...(social.length ? { sameAs: social } : {}),
  address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
  areaServed: { "@type": "Country", name: "Egypt" },
};
const website = {
  "@type": "WebSite",
  "@id": url("#website"),
  name: Config.brandName,
  alternateName: brandAr,
  url: url(),
  inLanguage: "ar",
  publisher: { "@id": STORE_ID },
};
const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});
function productData(p) {
  return {
    "@type": "Product",
    "@id": url(`${productPath(p)}#product`),
    name: p.name.ar,
    ...(p.description.ar ? { description: p.description.ar } : {}),
    sku: p.code,
    ...(p.category.ar ? { category: p.category.ar } : {}),
    ...(p.photos.length ? { image: p.photos.map((ph) => url(ph.src)) } : {}),
    ...(typeof p.price === "number"
      ? {
          offers: {
            "@type": "Offer",
            url: url(productPath(p)),
            price: p.price,
            priceCurrency: "EGP",
            availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@id": STORE_ID },
          },
        }
      : {}),
  };
}

// ---------- What a visitor without JavaScript (and a crawler that runs none) reads ----------
const productList = (items) =>
  `<ul>${items.map((p) => `<li><a href="${href(productPath(p))}">${esc(p.name.ar)}</a>${p.price != null ? ` · ${esc(price(p.price))}` : ""}</li>`).join("")}</ul>`;
const contactLine = `<p><a href="${href()}">${esc(ar.nav.home)}</a> · <a href="${href("shop/")}">${esc(ar.nav.shop)}</a>${wa ? ` · <a href="${wa}">${esc(ar.contact.whatsappCta)}</a>` : ""}</p>`;
const enableJs = "<p>من فضلك شغلي الجافاسكريبت علشان تشوفي الموقع كامل. / Please enable JavaScript to see the full site.</p>";

// ---------- One page ----------
function render({ path, title, description, image = media.og, type = "website", extra = [], graph, body, robots, canonical = true }) {
  let html = template;
  const set = (re, value) => {
    if (!re.test(html)) throw new Error(`Prerender: ${re} is missing from index.html`);
    html = html.replace(re, value);
  };
  const meta = (attr, key) => new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
  set(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  set(meta("name", "description"), `<meta name="description" content="${esc(description)}" />`);
  set(meta("property", "og:type"), `<meta property="og:type" content="${type}" />`);
  set(meta("property", "og:title"), `<meta property="og:title" content="${esc(title)}" />`);
  set(meta("property", "og:description"), `<meta property="og:description" content="${esc(description)}" />`);
  set(meta("property", "og:url"), `<meta property="og:url" content="${esc(url(path))}" />`);
  if (image) set(meta("property", "og:image"), `<meta property="og:image" content="${esc(url(image))}" />`);
  const head = [
    // the navbar logo, the first image on every page: fetched alongside the script, not after it
    media.logoSet
      ? `<link rel="preload" as="image" type="image/webp" imagesrcset="${logoSrcSet(media.logoSet, base)}" imagesizes="${NAV_LOGO_SIZES}" fetchpriority="high" />`
      : "",
    ...extra,
    canonical ? `<link rel="canonical" href="${esc(url(path))}" />` : "",
    robots ? `<meta name="robots" content="${robots}" />` : "",
    Config.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(Config.googleSiteVerification)}" />` : "",
    graph ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>` : "",
  ].filter(Boolean);
  html = html.replace("</head>", `  ${head.join("\n    ")}\n  </head>`);
  set(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${body}${enableJs}</noscript>`);
  return html;
}

function write(path, html, file = "index.html") {
  const dir = join(DIST, decodeURIComponent(path));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, file), html);
}

// ---------- Pages ----------
const pages = [];
pages.push({
  path: "",
  title: ar.meta.title,
  description: ar.meta.description,
  graph: [store, website],
  body: `<h1>${esc(brandAr)} | ${esc(Config.brandName)}</h1><p>${esc(ar.meta.description)}</p>${productList(products)}${contactLine}`,
});
pages.push({
  path: "shop/",
  title: ar.meta.shopTitle,
  description: ar.meta.shopDescription,
  extra: [photoPreload(firstCard?.photos[0], CARD_SIZES)],
  graph: [store, crumbs([[brandAr, url()], [ar.nav.shop, url("shop/")]])],
  body: `<h1>${esc(ar.shop.title)}</h1><p>${esc(ar.meta.shopDescription)}</p>${productList(products)}${contactLine}`,
});
pages.push({
  path: "reviews/",
  title: ar.meta.reviewsTitle,
  description: ar.meta.reviewsDescription,
  robots: realReviews ? undefined : "noindex, follow",
  graph: [store],
  body: `<h1>${esc(ar.reviews.title)}</h1><p>${esc(realReviews ? ar.meta.reviewsDescription : ar.reviews.sampleLead)}</p>${contactLine}`,
});
for (const p of products) {
  const path = productPath(p);
  const desc = ar.meta.productDescription.replace("{{description}}", p.description.ar).trim();
  pages.push({
    path,
    title: `${p.name.ar} | ${brandAr}`,
    description: desc,
    image: p.og || media.og,
    // Facebook / Instagram / Pinterest read the price and stock from these
    type: "product",
    extra: [
      // a piece with a 360 view opens on it (pages/ProductPage.jsx), not on its first photo
      p.spin ? "" : photoPreload(p.photos[0], GALLERY_SIZES),
      ...(typeof p.price === "number"
        ? [
            `<meta property="product:price:amount" content="${p.price}" />`,
            `<meta property="product:price:currency" content="EGP" />`,
            `<meta property="product:availability" content="${p.available ? "in stock" : "out of stock"}" />`,
          ]
        : []),
    ],
    graph: [store, productData(p), crumbs([[brandAr, url()], [ar.nav.shop, url("shop/")], [p.name.ar, url(path)]])],
    body: `<h1>${esc(p.name.ar)}</h1>${p.description.ar ? `<p>${esc(p.description.ar)}</p>` : ""}${p.price != null ? `<p>${esc(price(p.price))}</p>` : ""}${p.category.ar ? `<p>${esc(p.category.ar)}</p>` : ""}${contactLine}`,
  });
}
for (const pg of pages) write(pg.path, render(pg));

// any other path: the app shows its not-found page; GitHub Pages sends it with status 404
write(
  "",
  render({ path: "", title: `${ar.notFound.title} | ${brandAr}`, description: ar.meta.description, robots: "noindex", canonical: false, body: contactLine }),
  "404.html",
);

// ---------- sitemap.xml and robots.txt (need the absolute site URL) ----------
if (site) {
  const indexed = pages.filter((pg) => !pg.robots);
  const photosOf = (path) => products.find((p) => productPath(p) === path)?.photos || [];
  const entries = indexed.map((pg) => {
    const images = photosOf(pg.path).map((ph) => `<image:image><image:loc>${esc(url(ph.src))}</image:loc></image:image>`).join("");
    return `  <url><loc>${esc(url(pg.path))}</loc>${images}</url>`;
  });
  writeFileSync(
    join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.join("\n")}\n</urlset>\n`,
  );
  if (base === "/") writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
}

console.log(
  `[prerender] ${pages.length} pages + 404.html, sitemap: ${site ? "yes" : "no (needs SITE_URL)"}, robots.txt: ${site && base === "/" ? "yes" : "no (only on a custom domain)"}, reviews indexed: ${realReviews ? "yes" : "no (samples)"}.`,
);
