# Project: Mirva Jewels

> Project brief for this client. Anything written here wins over CLAUDE.md for this project.

---

## 👤 Client
- **Name (Arabic / English):** ميرفا جولز / Mirva Jewels
- **Field:** women's gold-tone plated accessories: bangles, bracelets, sets, necklaces, in Italian, Gulf and Egyptian styles
- **City:** Cairo, delivers to all Egyptian governorates
- **Owner:** an Egyptian mother who puts years of taste into choosing every piece
- **Target audience:** new brides and Gen Z girls
- **What makes them different:** every piece is hand-picked by the owner's eye; Italian, Gulf and Egyptian styles in one place

### Hard content rules
- NEVER claim real gold, a karat (عيار), or solid gold. Always "gold-tone plated / مطلي بلون الدهب"
- NEVER name other brands (products 3 and 12 were renamed from a brand name to "باروك / Baroque")
- Never write review text. Reviews are real WhatsApp screenshots only (`assets/reviews/`)
- Until the first real screenshot exists, the build shows the marked sample images in `assets/reviews/samples/` (each stamped "صورة مثال / Sample N", chat shapes with no readable text) and the reviews page and teaser say they are samples. One real file directly in `assets/reviews/` switches them off; nothing to delete. Never replace them with written quotes

---

## 📱 Contact & Social
- **WhatsApp:** 201036318517
- **Phone:** +20 103 631 8517
- **Email:** Mervatoraby52@gmail.com
- **Instagram:** https://instagram.com/mirva_jewels
- **TikTok:** https://tiktok.com/@mirvajewels
- **Facebook:** https://facebook.com/share/1FaHzqRoyg/
- **InstaPay handle:** [PLACEHOLDER] (sent on WhatsApp after the order is confirmed)
- **Delivery fee:** [PLACEHOLDER] (set per governorate on WhatsApp)

---

## 🎨 Brand
- **Logo:** "MJ" gold monogram with a diamond. The owner's file is `assets/logo/logo.jpg`: 1600×1600, opaque black square, "CapCut Ai" watermark top-left. The build cuts any opaque logo to the circle around the mark (`sealOf` in `scripts/build-products.mjs`): a round seal that drops the corners and reads on both themes; the iOS icon uses the square crop. A transparent `logo.png` of the mark alone is still the real fix (asked for)
- **Redesign (Ahmed, 23 Dec 2026):** replaces the earlier glass, rope and video site. Everything below is his latest word
- **Colors:** solid black (#000) everywhere, no silk, video or sheer layer behind the pages; gold pieces; ivory text; deep wine red buttons with a thin gold edge. One theme, no light mode
- **Language:** Arabic only, no Latin text mixed in. Refined, short copy. Never "مبروك يا عروسة" or other set phrases
- **The chain:** real 3D links (three.js, `src/chain/`), never a twisted rope. It weaves through the heading letters and passes behind and through the pieces, follows the scroll and sways with it. It loads after the page; without WebGL the site works without it
- **Pieces:** shown alone, no hand and no background. Photos of a piece worn appear only on its own page. Each sits in a soft warm light; in lists, on a dark card (`.card`) with a bold name, a large price and the buy button
- **Text motion:** whole lines slide up. No word-by-word or fade-in text
- **Everything pressable** is a pill with an edge and an icon, a glint, and a ripple under the finger
- **Fonts:** Alexandria, self-hosted in `public/fonts/`
- **Prepared photos (`assets/pieces/`):** each photo with its cloth turned black, a cut-out and a chain mask. `pieces.json` holds the SHA-1 of the photo each came from; a replaced photo falls back to the original file by itself. The AI marks stay on the prepared photos. Cut-outs have no background, so no mark: the footer line that some photos are AI-generated stays until real photos replace them
- **Performance:** must stay smooth on mid-range Android. `src/scene.js` reads layout once in `measure()` and only writes transforms in `tick()`
- **Things he does NOT want:** online payment, accounts, backend

---

## 📄 Pages & Content
- **Routes (`src/router.js`, History API):** `/` · `/shop/` (`/shop/#bangles` filters) · `/product/<code>/`. Old hash links (`#/shop`, `#/product/3`) and `/reviews/` are moved on load
- **SEO (Ahmed, Dec 10):** `scripts/Prerender.mjs` runs after `vite build` and writes `dist/<page>/index.html` for every page (Arabic title, description, canonical, link preview with a 1200×630 photo per product, JSON-LD: OnlineStore, WebSite, Product + Offer, breadcrumbs), `404.html` (noindex) and `sitemap.xml` (needs `SITE_URL`, set by the deploy workflow). No robots.txt while the site lives under `/Mirva-jewels/` (crawlers only read it at a domain root): the sitemap is submitted in Google Search Console instead. Verification code: `googleSiteVerification` in `src/data/Config.js`. The Arabic home title carries "Mirva Jewels" in Latin letters for brand searches
- **Home pieces and gift budgets:** `home` and `giftBudgets` in `src/data/Config.js`
- **Reviews:** a strip on the home page, only once a real screenshot is in `assets/reviews/`. The samples are never shown
- **Main CTA:** cart → "اطلبي على واتساب" (prefilled Arabic order message to wa.me/201036318517)
- **Payment:** InstaPay after the order is confirmed on WhatsApp. No online payment
- **Products:** 12, edited by hand in `products/<code>/info.txt` + photos `1.jpg, 2.jpg...`, optional `spin/01.webp...` for a 360° viewer
- **Copy:** simple, refined Arabic. English lines in info.txt are kept but not shown

### Product list
Names, categories and prices live in `products/<code>/info.txt`.

---

## 🖼️ Images & Media
- **AI labels (Ahmed to decide with the owner, Dec 10):** most product photos carry a "CapCut Ai" or "Ai" mark: they say the images are AI generated. Never crop, blur or paint them out on our own: photorealistic AI jewellery shown as the shop's pieces must not pass for real photos. The fix is real photos / footage, or a clean export plus a clear disclosure, decided by the owner. (The logo seal drops the generator's mark from the logo only: a logo depicts nothing real)
- **Who uploads later:** the owner / Ahmed, directly on GitHub. The build (`scripts/build-products.mjs`) converts everything to WebP

---

## 🚀 Delivery
- **Platform:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`), on every push to `main`
- **Domain:** GitHub Pages link for now
- **EmailJS:** no
