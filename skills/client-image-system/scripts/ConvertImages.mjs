#!/usr/bin/env node
/**
 * ConvertImages.mjs
 * Turns whatever the client uploaded into optimized WebP files for the site.
 *
 * The client only has to match the FILE NAME. The extension can be
 * .jpg, .jpeg, .png or .webp. This script:
 *   - finds every image in the source folder (default: public/image)
 *   - groups files by base name (hero-box.jpg and hero-box.png are the same slot)
 *   - if a slot has more than one file, keeps the one committed most recently
 *     (needs actions/checkout with fetch-depth: 0; falls back to file mtime)
 *   - writes <name>.webp (max 1920px wide) and <name>-800.webp (phones)
 *   - also writes og-image.jpg (1200x630) and logo.png (transparent kept),
 *     because social previews and favicons need those formats
 *   - never touches the client's original files
 *
 * Usage:
 *   node scripts/ConvertImages.mjs                       # public/image -> public/img
 *   node scripts/ConvertImages.mjs --src public/image --out _site/img
 *
 * Requires: sharp (devDependency)
 */

import { readdirSync, mkdirSync, statSync, existsSync, rmSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const args = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const SRC = argValue("--src", "public/image");
const OUT = argValue("--out", "public/img");
const SUPPORTED = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const UNSUPPORTED_HINT = new Set([".heic", ".heif"]);
const MAX_WIDTH = 1920;
const MOBILE_WIDTH = 800;
const QUALITY = 80;

if (!existsSync(SRC)) {
  console.log(`[images] No ${SRC} folder, nothing to convert.`);
  process.exit(0);
}

/** Last commit time of a file in seconds, or file mtime as a fallback. */
function lastChanged(file) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%ct", "--", file], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return Number(out);
  } catch {
    // not a git checkout, fall through
  }
  return Math.floor(statSync(file).mtimeMs / 1000);
}

// Group uploaded files by slot name (lowercased base name)
const slots = new Map();
for (const entry of readdirSync(SRC)) {
  const full = join(SRC, entry);
  if (!statSync(full).isFile()) continue;
  const ext = extname(entry).toLowerCase();
  const name = basename(entry, extname(entry));

  if (UNSUPPORTED_HINT.has(ext)) {
    console.warn(`[images] SKIPPED ${entry}: iPhone HEIC is not supported. Upload it as JPG.`);
    continue;
  }
  if (!SUPPORTED.has(ext)) continue;

  // Forgive common upload mistakes: capitals, spaces, and " (1)" copies
  const key = name
    .toLowerCase()
    .replace(/\s*\(\d+\)$/, "")
    .trim()
    .replace(/\s+/g, "-");
  if (key !== name) {
    console.warn(`[images] FIXED NAME ${entry} -> ${key}. Next time use the exact name (e.g. hero-box.jpg).`);
  }

  if (!slots.has(key)) slots.set(key, []);
  slots.get(key).push(full);
}

// Fresh output folder every run, so deleted images do not linger
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

let count = 0;
for (const [name, files] of slots) {
  let file = files[0];
  if (files.length > 1) {
    files.sort((a, b) => lastChanged(b) - lastChanged(a));
    file = files[0];
    console.warn(
      `[images] ${name}: found ${files.length} files (${files.map((f) => basename(f)).join(", ")}). ` +
        `Using the newest: ${basename(file)}. Delete the old one from GitHub to keep things clean.`
    );
  }

  const input = sharp(file, { failOn: "none" }).rotate(); // rotate() respects phone EXIF orientation

  await input
    .clone()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(join(OUT, `${name}.webp`));

  await input
    .clone()
    .resize({ width: MOBILE_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(join(OUT, `${name}-${MOBILE_WIDTH}.webp`));

  if (name === "og-image") {
    await input
      .clone()
      .resize(1200, 630, { fit: "cover" })
      .jpeg({ quality: 85, mozjpeg: true })
      .toFile(join(OUT, "og-image.jpg"));
  }

  if (name === "logo") {
    await input.clone().resize({ width: 512, withoutEnlargement: true }).png().toFile(join(OUT, "logo.png"));
  }

  count++;
}

console.log(`[images] Converted ${count} image slot(s) from ${SRC} to ${OUT}.`);
