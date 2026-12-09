#!/usr/bin/env node
/**
 * MakePlaceholders.mjs
 * One-off helper: writes temporary product photos (product number on a dark
 * glass card) into every products/<code>/ folder that has no photos yet.
 * Real photos uploaded by the owner are never touched.
 *
 * Usage: npm run placeholders
 */
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = "products";
const PHOTO = /^\d+\.(jpe?g|png|webp)$/i;
const W = 1200;
const H = 1500;

function card(code, shot, total) {
  const num = String(code).padStart(2, "0");
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="0.3" cy="0.2" r="1.1">
      <stop offset="0" stop-color="#3a2531"/>
      <stop offset="0.55" stop-color="#1b1118"/>
      <stop offset="1" stop-color="#100a0f"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.75" cy="0.85" r="0.6">
      <stop offset="0" stop-color="#c79a45" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#c79a45" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}">
      <stop offset="0" stop-color="#f3dc9a"/>
      <stop offset="0.5" stop-color="#cfa14a"/>
      <stop offset="1" stop-color="#ecd08a"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.03"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="120" y="150" width="${W - 240}" height="${H - 300}" rx="28" fill="url(#glass)" stroke="#f3dc9a" stroke-opacity="0.28" stroke-width="2"/>
  <text x="${W / 2}" y="${H / 2 + 110}" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif, serif" font-size="360" fill="url(#gold)">${num}</text>
  <line x1="${W / 2 - 90}" y1="${H / 2 + 200}" x2="${W / 2 + 90}" y2="${H / 2 + 200}" stroke="url(#gold)" stroke-width="3"/>
  <text x="${W / 2}" y="${H / 2 + 280}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="44" letter-spacing="12" fill="#e9d9b8" fill-opacity="0.75">MIRVA JEWELS</text>
  <text x="${W / 2}" y="${H - 220}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="36" fill="#e9d9b8" fill-opacity="0.5">${shot} / ${total}</text>
</svg>`;
}

if (!existsSync(ROOT)) process.exit(0);
let made = 0;
for (const code of readdirSync(ROOT)) {
  const dir = join(ROOT, code);
  if (!statSync(dir).isDirectory()) continue;
  if (readdirSync(dir).some((f) => PHOTO.test(f))) continue;
  const total = 2;
  for (let i = 1; i <= total; i++) {
    await sharp(Buffer.from(card(code, i, total))).jpeg({ quality: 78, mozjpeg: true }).toFile(join(dir, `${i}.jpg`));
    made++;
  }
}
console.log(`[placeholders] wrote ${made} placeholder photo(s).`);
