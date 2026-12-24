#!/usr/bin/env node
/**
 * build-products.mjs
 * Turns the folders the owner edits by hand into data + optimized images.
 * Runs automatically before `npm run dev` and `npm run build`.
 *
 * Reads:
 *   products/<code>/info.txt          product details (Arabic + optional English lines)
 *   products/<code>/1.jpg, 2.png ...   photos, numbered (jpg / jpeg / png / webp)
 *   products/<code>/spin/01.webp ...   optional 360° frames
 *   assets/logo/logo.(svg|png|webp|jpg) transparent is best; an opaque one is cut to a round seal
 *   assets/pieces/<code>/...           the same photos prepared for the black site (see pieces.json)
 *   assets/film/*.webp                 16 frames of light on the clear film over the necklaces
 *   assets/reviews/*                   WhatsApp screenshots
 *   assets/reviews/samples/*           marked sample images, used only while there is no screenshot
 *   assets/og-image.(jpg|png|webp)     optional link-preview image
 *
 * Writes (git-ignored, rebuilt every run):
 *   public/generated/...               WebP images, masks, logo, icons, og-image (+ one per product)
 *   src/data/generated/products.json, reviews.json, media.json
 *
 * Owner mistakes never fail the build: they print a warning (shown in the
 * GitHub Actions summary) and the site stays up.
 */
import {
  readdirSync, readFileSync, statSync, existsSync, mkdirSync, rmSync, writeFileSync, copyFileSync,
} from "node:fs";
import { join, extname, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import sharp from "sharp";

const PRODUCTS = "products";
const ASSETS = "assets";
const OUT = "public/generated";
const DATA = "src/data/generated";
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const HEIC_EXT = new Set([".heic", ".heif"]);
const PHOTO_MAX = 1400;
const PHOTO_SM = 640;
const SPIN_MAX = 900;
const MIN_SPIN_FRAMES = 8;
const QUALITY = 80;

const IN_CI = process.env.GITHUB_ACTIONS === "true";
let warnings = 0;
function warn(title, message) {
  warnings++;
  if (IN_CI) console.log(`::warning title=${title}::${message}`);
  else console.warn(`[content] WARNING (${title}): ${message}`);
}

/** Last commit time in seconds, or file mtime outside git. */
function lastChanged(file) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%ct", "--", file], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return Number(out);
  } catch {
    // not a git checkout
  }
  return Math.floor(statSync(file).mtimeMs / 1000);
}

const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const isFile = (p) => existsSync(p) && statSync(p).isFile();

/** Arabic-Indic and Persian digits to ASCII. */
function asciiDigits(s) {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Loose Arabic normalization so "الأسم", "الاسم", "اسم" all match. */
function normKey(s) {
  return s
    .replace(/ـ/g, "")
    .replace(/[ً-ٟ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^ال/, "")
    .trim()
    .toLowerCase();
}

const KEYS = new Map([
  ["اسم", "nameAr"],
  ["قسم", "categoryAr"],
  ["سعر", "price"],
  ["وصف", "descriptionAr"],
  ["متاح", "available"],
  ["متوفر", "available"],
  ["name", "nameEn"],
  ["category", "categoryEn"],
  ["description", "descriptionEn"],
  ["price", "price"],
  ["available", "available"],
]);

function parseInfo(text) {
  const fields = {};
  let last = null;
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { last = null; continue; }
    if (line.startsWith("#")) continue;
    const m = line.match(/^([^:：]{1,20})[:：]\s*(.*)$/);
    const key = m ? KEYS.get(normKey(m[1])) : undefined;
    if (key) {
      fields[key] = m[2].trim();
      last = key;
    } else if (last && (last.startsWith("description"))) {
      // a description that continues on the next line
      fields[last] = `${fields[last]} ${line}`.trim();
    }
  }
  return fields;
}

function parsePrice(value) {
  if (!value) return null;
  const m = asciiDigits(value).replace(/[,٬\s]/g, "").match(/\d+(\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parseAvailable(value) {
  if (!value) return true;
  const v = normKey(value);
  return !["لا", "لأ", "no", "false", "0", "خلص", "مش متاح", "غير متاح"].includes(v) && !v.startsWith("لا");
}

/** Group numbered image files: { 1: path, 2: path }, newest commit wins on duplicates. */
function numberedImages(dir, label) {
  const groups = new Map();
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!isFile(full)) continue;
    const ext = extname(entry).toLowerCase();
    const base = basename(entry, extname(entry)).trim();
    if (HEIC_EXT.has(ext)) {
      warn("HEIC photo", `${label}/${entry} is an iPhone HEIC photo and was skipped. Upload it as JPG.`);
      continue;
    }
    if (!IMAGE_EXT.has(ext)) continue;
    const m = asciiDigits(base).match(/^0*(\d+)(\s*\(\d+\))?$/);
    if (!m) {
      warn("Photo name", `${label}/${entry} was skipped: photos must be named with a number only (1.jpg, 2.jpg ...).`);
      continue;
    }
    const n = Number(m[1]);
    if (!groups.has(n)) groups.set(n, []);
    groups.get(n).push(full);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([n, files]) => {
      if (files.length > 1) {
        files.sort((a, b) => lastChanged(b) - lastChanged(a));
        warn("Duplicate photo", `${label}: ${files.map((f) => basename(f)).join(", ")} share number ${n}. Using the newest: ${basename(files[0])}.`);
      }
      return { n, file: files[0] };
    });
}

async function toWebp(file, out, width) {
  const info = await sharp(file, { failOn: "none" })
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(out);
  return { w: info.width, h: info.height };
}

/** Newest file in a folder whose base name matches. */
function pickNewest(dir, baseName, exts) {
  if (!isDir(dir)) return null;
  const files = readdirSync(dir)
    .filter((f) => exts.has(extname(f).toLowerCase()) && basename(f, extname(f)).toLowerCase().trim() === baseName)
    .map((f) => join(dir, f));
  if (!files.length) return null;
  files.sort((a, b) => lastChanged(b) - lastChanged(a));
  return files[0];
}

function compareCodes(a, b) {
  const na = Number(asciiDigits(a));
  const nb = Number(asciiDigits(b));
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  if (Number.isFinite(na)) return -1;
  if (Number.isFinite(nb)) return 1;
  return a.localeCompare(b);
}

// ---------------------------------------------------------------------------

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
mkdirSync(DATA, { recursive: true });

// Link previews (WhatsApp, Facebook): 1200x630 JPG, the size and format every app reads
const OG_BG = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><radialGradient id="a" cx="0.5" cy="0.45" r="0.8">
    <stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000"/>
  </radialGradient></defs><rect width="1200" height="630" fill="url(#a)"/></svg>`);

// Prepared photos -------------------------------------------------------------
/** The part of a cut-out that holds the piece itself: { x, y, w, h } in pixels. */
async function visibleBox(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let [left, top, right, bottom] = [info.width, info.height, -1, -1];
  for (let i = 0; i < data.length; i += 4) {
    if ((Math.max(data[i], data[i + 1], data[i + 2]) * data[i + 3]) / 255 < 40) continue;
    const x = (i / 4) % info.width;
    const y = Math.floor(i / 4 / info.width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < 0) return { x: 0, y: 0, w: info.width, h: info.height };
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

// assets/pieces holds each photo with its cloth turned solid black, a cut-out of the piece, and a
// mask that lets the gold chain pass behind it. pieces.json keeps the fingerprint of the photo each
// one was made from: when the owner uploads a new photo, the fingerprint no longer matches and the
// site shows the new photo as it is, never an old picture of the piece.
const PIECES = join(ASSETS, "pieces");
const prepared = isFile(join(PIECES, "pieces.json")) ? JSON.parse(readFileSync(join(PIECES, "pieces.json"), "utf8")) : {};
const fingerprint = (file) => createHash("sha1").update(readFileSync(file)).digest("hex");

// Products ------------------------------------------------------------------
const products = [];
const codes = isDir(PRODUCTS)
  ? readdirSync(PRODUCTS).filter((c) => isDir(join(PRODUCTS, c)) && !c.startsWith(".") && !c.startsWith("_")).sort(compareCodes)
  : [];

for (const code of codes) {
  const dir = join(PRODUCTS, code);
  const label = `products/${code}`;
  const safeCode = code.trim().replace(/\s+/g, "-");
  const infoPath = readdirSync(dir).find((f) => f.toLowerCase() === "info.txt");
  if (!infoPath) {
    warn("Missing info.txt", `${label} has no info.txt, so it is not shown on the site.`);
    continue;
  }
  const f = parseInfo(readFileSync(join(dir, infoPath), "utf8"));

  const nameAr = f.nameAr || f.nameEn || `منتج ${code}`;
  if (!f.nameAr) warn("Missing name", `${label}/info.txt has no "الاسم:" line.`);
  const price = parsePrice(f.price);
  let available = parseAvailable(f.available);
  if (price === null) {
    warn("Price", `${label}/info.txt: the price "${f.price ?? ""}" is not a number, so the product shows as unavailable.`);
    available = false;
  }
  for (const [k, line] of [["nameEn", "Name:"], ["descriptionEn", "Description:"], ["categoryEn", "Category:"]]) {
    if (!f[k]) warn("English text", `${label}/info.txt has no "${line}" line. The English site shows the Arabic text instead.`);
  }

  const outDir = join(OUT, "products", safeCode);
  mkdirSync(outDir, { recursive: true });
  const photos = [];
  let firstPhoto = null;
  const ready = prepared[code];
  const originals = numberedImages(dir, label);
  const fresh = new Set(originals.filter(({ n, file }) => ready?.photos[n] === fingerprint(file)).map(({ n }) => n));
  if (ready) {
    // the piece alone comes first, then photos of it worn, then any the owner added
    const place = ({ n }) => (ready.order.includes(n) ? ready.order.indexOf(n) : 100 + n);
    originals.sort((a, b) => place(a) - place(b));
  }
  if (ready && fresh.size < originals.length) {
    warn("New photo", `${label}: a new photo was uploaded, so it shows with its own background until it is prepared for the black site.`);
  }
  for (const { n, file: original } of originals) {
    const black = join(PIECES, code, `${n}.webp`);
    const file = fresh.has(n) && isFile(black) ? black : original;
    const maskFile = join(PIECES, code, `${n}-mask.png`);
    const mask = fresh.has(n) && isFile(maskFile) ? `generated/products/${safeCode}/${n}-mask.png` : null;
    if (mask) copyFileSync(maskFile, join("public", mask));
    firstPhoto ??= file;
    const big = await toWebp(file, join(outDir, `${n}.webp`), PHOTO_MAX);
    await toWebp(file, join(outDir, `${n}-${PHOTO_SM}.webp`), PHOTO_SM);
    photos.push({
      src: `generated/products/${safeCode}/${n}.webp`,
      srcSm: `generated/products/${safeCode}/${n}-${PHOTO_SM}.webp`,
      w: big.w,
      h: big.h,
      mask,
    });
  }
  let cut = null;
  if (ready?.cut && fresh.has(ready.cut) && isFile(join(PIECES, code, "cut.webp"))) {
    const { width, height } = await sharp(join(PIECES, code, "cut.webp")).metadata();
    copyFileSync(join(PIECES, code, "cut.webp"), join(outDir, "cut.webp"));
    const box = await visibleBox(join(PIECES, code, "cut.webp"));
    await sharp(join(PIECES, code, "cut.webp"))
      .resize({ width: 480 })
      .webp({ quality: 84 })
      .toFile(join(outDir, "cut-480.webp"));
    const hasMask = isFile(join(PIECES, code, "cut-mask.png"));
    if (hasMask) copyFileSync(join(PIECES, code, "cut-mask.png"), join(outDir, "cut-mask.png"));
    cut = {
      src: `generated/products/${safeCode}/cut.webp`,
      srcSm: `generated/products/${safeCode}/cut-480.webp`,
      w: width,
      h: height,
      mask: hasMask ? `generated/products/${safeCode}/cut-mask.png` : null,
      box,
    };
  }
  if (!photos.length) warn("No photos", `${label} has no photos yet. Upload 1.jpg.`);

  // the product page's link preview: its first photo, whole, on onyx
  let og = null;
  if (firstPhoto) {
    mkdirSync(join(OUT, "og"), { recursive: true });
    const photo = await sharp(firstPhoto, { failOn: "none" }).rotate().resize(1200, 630, { fit: "inside" }).toBuffer();
    await sharp(OG_BG).composite([{ input: photo, gravity: "center" }]).jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, "og", `${safeCode}.jpg`));
    og = `generated/og/${safeCode}.jpg`;
  }

  let spin = null;
  const spinDir = readdirSync(dir).map((e) => join(dir, e)).find((p) => isDir(p) && basename(p).toLowerCase() === "spin");
  if (spinDir) {
    const frames = numberedImages(spinDir, `${label}/spin`);
    if (frames.length >= MIN_SPIN_FRAMES) {
      mkdirSync(join(outDir, "spin"), { recursive: true });
      let size = null;
      for (let i = 0; i < frames.length; i++) {
        const name = String(i + 1).padStart(2, "0");
        size = await toWebp(frames[i].file, join(outDir, "spin", `${name}.webp`), SPIN_MAX);
      }
      spin = { base: `generated/products/${safeCode}/spin/`, frames: frames.length, w: size.w, h: size.h };
    } else if (frames.length) {
      warn("360 frames", `${label}/spin has ${frames.length} frame(s); at least ${MIN_SPIN_FRAMES} are needed for the 360° view. Showing normal photos.`);
    }
  }

  products.push({
    code: safeCode,
    name: { ar: nameAr, en: f.nameEn || nameAr },
    category: { ar: f.categoryAr || f.categoryEn || "", en: f.categoryEn || f.categoryAr || "" },
    price,
    available,
    description: { ar: f.descriptionAr || "", en: f.descriptionEn || f.descriptionAr || "" },
    photos,
    cut,
    og,
    spin,
  });
}

// Reviews -------------------------------------------------------------------
// Real screenshots sit directly in assets/reviews/. Until the first one is uploaded, the marked
// sample images in assets/reviews/samples/ fill the page (flagged sample: true, so the page says
// they are samples). They drop out by themselves once a real screenshot exists.
const reviews = [];
const reviewsDir = join(ASSETS, "reviews");
let sampleReviews = false;
if (isDir(reviewsDir)) {
  let files = [];
  for (const entry of readdirSync(reviewsDir)) {
    const full = join(reviewsDir, entry);
    if (!isFile(full)) continue;
    const ext = extname(entry).toLowerCase();
    if (HEIC_EXT.has(ext)) {
      warn("HEIC screenshot", `assets/reviews/${entry} is HEIC and was skipped. Upload it as JPG or PNG.`);
      continue;
    }
    if (IMAGE_EXT.has(ext)) files.push(full);
  }
  files.sort((a, b) => lastChanged(b) - lastChanged(a) || a.localeCompare(b));
  const samplesDir = join(reviewsDir, "samples");
  if (!files.length && isDir(samplesDir)) {
    files = readdirSync(samplesDir)
      .filter((f) => IMAGE_EXT.has(extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((f) => join(samplesDir, f));
    sampleReviews = files.length > 0;
  }
  mkdirSync(join(OUT, "reviews"), { recursive: true });
  for (let i = 0; i < files.length; i++) {
    const id = `review-${i + 1}`;
    const big = await toWebp(files[i], join(OUT, "reviews", `${id}.webp`), 1200);
    await toWebp(files[i], join(OUT, "reviews", `${id}-${PHOTO_SM}.webp`), PHOTO_SM);
    reviews.push({
      id,
      src: `generated/reviews/${id}.webp`,
      srcSm: `generated/reviews/${id}-${PHOTO_SM}.webp`,
      w: big.w,
      h: big.h,
      ...(sampleReviews ? { sample: true } : {}),
    });
  }
}

// Logo, icons, link preview -------------------------------------------------
// the dark theme surface (#0d0c0a), behind the home-screen icon
const DARK = { r: 13, g: 12, b: 10, alpha: 1 };

/**
 * A logo with no transparency (a JPG export: the mark on a square of colour, maybe an app's
 * watermark in a corner) is cut to the circle around the mark: a round seal that reads on both
 * themes, without the square's corners. Returns { square, round } as 512px PNG buffers, or null
 * when the logo is transparent already (used as it is) or no mark stands out from its background.
 */
async function sealOf(file) {
  if ((await sharp(file, { failOn: "none" }).stats()).isOpaque === false) return null;
  const flat = await sharp(file, { failOn: "none" }).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = flat.info.width;
  const H = flat.info.height;
  const full = () => sharp(flat.data, { raw: { width: W, height: H, channels: 3 } });
  const { data, info } = await full().resize({ width: 400 }).raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const at = (x, y, c) => data[(y * w + x) * 3 + c];

  // the background: the median colour of a thin ring along the edges
  const edge = Math.max(2, Math.round(w * 0.03));
  const ring = [[], [], []];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < edge || y < edge || x >= w - edge || y >= h - edge) for (let c = 0; c < 3; c++) ring[c].push(at(x, y, c));
    }
  }
  const bg = ring.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);

  // the mark: pixels that stand out from the background, away from the corners where watermarks sit
  const margin = Math.round(Math.min(w, h) * 0.12);
  const ink = [];
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = margin; y < h - margin; y++) {
    for (let x = margin; x < w - margin; x++) {
      const d = Math.max(Math.abs(at(x, y, 0) - bg[0]), Math.abs(at(x, y, 1) - bg[1]), Math.abs(at(x, y, 2) - bg[2]));
      if (d <= 40) continue;
      ink.push(x, y);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  if (ink.length < 100) return null;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  let r = 0;
  for (let i = 0; i < ink.length; i += 2) r = Math.max(r, Math.hypot(ink[i] - cx, ink[i + 1] - cy));

  // back to full size, with a little air; pad with the background where the circle runs past an edge
  const k = W / w;
  const R = Math.round(r * 1.1 * k);
  const CX = Math.round(cx * k);
  const CY = Math.round(cy * k);
  const pad = Math.max(0, R - CX, R - CY, CX + R - W, CY + R - H);
  const background = { r: bg[0], g: bg[1], b: bg[2], alpha: 1 };
  const padded = await full().extend({ top: pad, bottom: pad, left: pad, right: pad, background }).png().toBuffer();
  const square = await sharp(padded)
    .extract({ left: CX - R + pad, top: CY - R + pad, width: 2 * R, height: 2 * R })
    .resize(512, 512)
    .png()
    .toBuffer();
  const circle = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><circle cx="256" cy="256" r="256"/></svg>');
  const round = await sharp(square).ensureAlpha().composite([{ input: circle, blend: "dest-in" }]).png().toBuffer();
  return { square, round };
}

const logoFile = pickNewest(join(ASSETS, "logo"), "logo", new Set([".svg", ".png", ".webp", ".jpg", ".jpeg"]));
let logo = null;
let logoSet = null;
if (logoFile) {
  const isSvg = extname(logoFile).toLowerCase() === ".svg";
  const input = () => sharp(logoFile, { failOn: "none", density: isSvg ? 384 : 72 });
  const seal = isSvg ? null : await sealOf(logoFile);
  if (seal) {
    console.log("[content] Logo: no transparent background, so the site shows the round middle as a seal. A transparent logo.png is better.");
    await sharp(seal.round).toFile(join(OUT, "logo.png"));
    await sharp(seal.round).resize(192, 192).png().toFile(join(OUT, "icon-192.png"));
    // iOS rounds the corners of a home-screen icon itself: the whole square, edge to edge
    await sharp(seal.square).resize(180, 180).png().toFile(join(OUT, "apple-touch-icon.png"));
  } else {
    await input().resize({ width: 512, height: 512, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(OUT, "logo.png"));
    await input().resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(OUT, "icon-192.png"));
    await input().resize(140, 140, { fit: "contain", background: DARK }).extend({ top: 20, bottom: 20, left: 20, right: 20, background: DARK }).flatten({ background: DARK }).png().toFile(join(OUT, "apple-touch-icon.png"));
  }
  if (isSvg) copyFileSync(logoFile, join(OUT, "logo.svg"));
  logo = isSvg ? "generated/logo.svg" : "generated/logo.png";
  if (!isSvg) {
    // what the page shows: a 160px file for the navbar and footer, 512px for the hero
    for (const size of [160, 512]) {
      await sharp(join(OUT, "logo.png")).resize(size, size).webp({ quality: 88, alphaQuality: 100 }).toFile(join(OUT, `logo-${size}.webp`));
    }
    logoSet = { 160: "generated/logo-160.webp", 512: "generated/logo-512.webp" };
  }
} else {
  warn("Logo", "No logo found in assets/logo/. Upload logo.png or logo.svg.");
}

const ogFile = pickNewest(ASSETS, "og-image", IMAGE_EXT);
if (ogFile) {
  await sharp(ogFile, { failOn: "none" }).rotate().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 85, mozjpeg: true }).toFile(join(OUT, "og-image.jpg"));
} else if (logoFile) {
  const mark = await sharp(join(OUT, "logo.png")).resize(380, 380, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp(OG_BG).composite([{ input: mark, gravity: "center" }]).jpeg({ quality: 85, mozjpeg: true }).toFile(join(OUT, "og-image.jpg"));
}

// The clear film over the necklaces ------------------------------------------
const filmDir = join(ASSETS, "film");
const film = isDir(filmDir) ? readdirSync(filmDir).filter((f) => f.endsWith(".webp")).sort() : [];
if (film.length) {
  mkdirSync(join(OUT, "film"), { recursive: true });
  for (const frame of film) copyFileSync(join(filmDir, frame), join(OUT, "film", frame));
}

// Data ----------------------------------------------------------------------
writeFileSync(join(DATA, "products.json"), JSON.stringify(products, null, 2));
writeFileSync(join(DATA, "reviews.json"), JSON.stringify(reviews, null, 2));
writeFileSync(join(DATA, "media.json"), JSON.stringify({ logo, logoSet, film: film.map((f) => `generated/film/${f}`), og: existsSync(join(OUT, "og-image.jpg")) ? "generated/og-image.jpg" : null }, null, 2));

console.log(
  `[content] ${products.length} product(s), ${reviews.length} review ${sampleReviews ? "sample image(s)" : "screenshot(s)"}, ` +
    `logo: ${logo ? "yes" : "no"}, warnings: ${warnings}.`,
);
