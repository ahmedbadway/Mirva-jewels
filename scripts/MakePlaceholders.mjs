#!/usr/bin/env node
/**
 * MakePlaceholders.mjs
 * One-off helper: writes temporary product photos (product number in gold on
 * onyx) into every products/<code>/ folder that has no photos yet.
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
      <stop offset="0" stop-color="#26231d"/>
      <stop offset="0.55" stop-color="#12110e"/>
      <stop offset="1" stop-color="#070706"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.75" cy="0.85" r="0.6">
      <stop offset="0" stop-color="#dfaf50" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#dfaf50" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}">
      <stop offset="0" stop-color="#fcf2cd"/>
      <stop offset="0.5" stop-color="#dfaf50"/>
      <stop offset="1" stop-color="#eed286"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fcf2cd" stop-opacity="0.07"/>
      <stop offset="1" stop-color="#fcf2cd" stop-opacity="0.01"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="120" y="150" width="${W - 240}" height="${H - 300}" rx="28" fill="url(#glass)" stroke="#eed286" stroke-opacity="0.24" stroke-width="2"/>
  <text x="${W / 2}" y="${H / 2 + 110}" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif, serif" font-size="360" fill="url(#gold)">${num}</text>
  <line x1="${W / 2 - 90}" y1="${H / 2 + 200}" x2="${W / 2 + 90}" y2="${H / 2 + 200}" stroke="url(#gold)" stroke-width="3"/>
  <text x="${W / 2}" y="${H / 2 + 280}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="44" letter-spacing="12" fill="#eeebe2" fill-opacity="0.72">MIRVA JEWELS</text>
  <text x="${W / 2}" y="${H - 220}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="36" fill="#eeebe2" fill-opacity="0.45">${shot} / ${total}</text>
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
