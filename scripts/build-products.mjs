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
 *   assets/logo/logo.(svg|png|webp|jpg)
 *   assets/video/hero.(mp4|webm)       optional hero video
 *   assets/reviews/*                   WhatsApp screenshots
 *   assets/reviews/samples/*           marked sample images, used only while there is no screenshot
 *   assets/og-image.(jpg|png|webp)     optional link-preview image
 *
 * Writes (git-ignored, rebuilt every run):
 *   public/generated/...               WebP images, logo, icons, og-image (+ one per product), video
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
    <stop offset="0" stop-color="#26231d"/><stop offset="0.6" stop-color="#12110e"/><stop offset="1" stop-color="#070706"/>
  </radialGradient></defs><rect width="1200" height="630" fill="url(#a)"/></svg>`);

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
  for (const { n, file } of numberedImages(dir, label)) {
    firstPhoto ??= file;
    const big = await toWebp(file, join(outDir, `${n}.webp`), PHOTO_MAX);
    await toWebp(file, join(outDir, `${n}-${PHOTO_SM}.webp`), PHOTO_SM);
    photos.push({
      src: `generated/products/${safeCode}/${n}.webp`,
      srcSm: `generated/products/${safeCode}/${n}-${PHOTO_SM}.webp`,
      w: big.w,
      h: big.h,
    });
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
const logoFile = pickNewest(join(ASSETS, "logo"), "logo", new Set([".svg", ".png", ".webp", ".jpg", ".jpeg"]));
let logo = null;
if (logoFile) {
  const isSvg = extname(logoFile).toLowerCase() === ".svg";
  const input = () => sharp(logoFile, { failOn: "none", density: isSvg ? 384 : 72 });
  await input().resize({ width: 512, height: 512, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(OUT, "logo.png"));
  await input().resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(OUT, "icon-192.png"));
  await input().resize(140, 140, { fit: "contain", background: DARK }).extend({ top: 20, bottom: 20, left: 20, right: 20, background: DARK }).flatten({ background: DARK }).png().toFile(join(OUT, "apple-touch-icon.png"));
  if (isSvg) copyFileSync(logoFile, join(OUT, "logo.svg"));
  logo = isSvg ? "generated/logo.svg" : "generated/logo.png";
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

// Hero video ----------------------------------------------------------------
let video = null;
const videoFile = pickNewest(join(ASSETS, "video"), "hero", new Set([".mp4", ".webm"]));
if (videoFile) {
  const ext = extname(videoFile).toLowerCase();
  mkdirSync(join(OUT, "video"), { recursive: true });
  copyFileSync(videoFile, join(OUT, "video", `hero${ext}`));
  const mb = statSync(videoFile).size / 1024 / 1024;
  if (mb > 12) warn("Video size", `assets/video/${basename(videoFile)} is ${mb.toFixed(1)} MB. Keep it under 8 MB (720p, no sound) so phones load it fast.`);
  video = { src: `generated/video/hero${ext}`, type: ext === ".webm" ? "video/webm" : "video/mp4" };
}

// Data ----------------------------------------------------------------------
writeFileSync(join(DATA, "products.json"), JSON.stringify(products, null, 2));
writeFileSync(join(DATA, "reviews.json"), JSON.stringify(reviews, null, 2));
writeFileSync(join(DATA, "media.json"), JSON.stringify({ logo, video, og: existsSync(join(OUT, "og-image.jpg")) ? "generated/og-image.jpg" : null }, null, 2));

console.log(
  `[content] ${products.length} product(s), ${reviews.length} review ${sampleReviews ? "sample image(s)" : "screenshot(s)"}, ` +
    `logo: ${logo ? "yes" : "no"}, video: ${video ? "yes" : "no"}, warnings: ${warnings}.`,
);
