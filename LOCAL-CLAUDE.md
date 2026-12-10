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
- **Brand colors:** black and gold only. Dark (default) = near-black onyx + gold. Light = pearl with ink text + antique gold. No plum, no pink (Ahmed, Dec 2026 redesign)
- **Vibe:** luxurious and deep
- **Design direction:** Taste alone. Black + gold, a fine twisted gold rope chain as the spine of the site (Ahmed asked for a fine rope chain with more life, Dec 2026)
- **Shape rule:** everything pressable is a pill or a circle; every surface (cards, panels, images) is 14px (`rounded-card`)
- **Motion level:** medium-high. "The gold chain": a fine twisted rope down the side of Home and Shop, painted on canvas (`src/utils/RopeChain.js` + `RopePainter.js`, no library). It drapes between the charms in soft S-curves and grows as you read (its tip follows 62% of the viewport); its free end swings like a hanging chain. Each section hangs on it as a charm (drop, coin, locket, numbered medallions, onyx bezel, lobster clasp at the end) that catches the rope, lights, swings once, then dangles in sympathy. Scrolling makes it sway; it settles about 2 s after you stop. A glint runs down it every 5-7 s; a mouse crossing it plucks it. "Mirva's picks" hang from the same rope (a festoon), tied to the side rope on wide screens. Inner pages get a fine straight rope at the edge. Reduced motion: the whole rope, still, every charm lit
- **Buttons:** gold bar with a light sweep, onyx in a gold bezel whose rim turns on hover, a gold glint where the finger presses; add to cart flies the photo into the bag (pattern from motion.dev "Add to basket" on 21st.dev)
- **Default language on first visit:** ar
- **Default theme on first visit:** dark (brand)
- **Fonts:** Alyamama (Arabic display) + Marcellus (Latin display) + IBM Plex Sans Arabic (body, Arabic + Latin), self-hosted in `public/fonts/`
- **Performance:** must stay smooth on mid-range Android. Real backdrop blur on nav, drawer, hero panel, menu and toast, and (Ahmed's request, Dec 10) on the glass panes over the background video: product card bodies (only the text part, never under the photo), How-to demos, the contact and shop-end panels, the reviews empty state. One blur per pane, never nested; what sits inside a pane is tinted, not blurred again. No Motion/Lenis. The rope runs one rAF loop only while something moves (nothing is drawn when idle) on canvas tiles that scroll natively; budget: median frame under 3 ms with the CPU slowed 4x (measured 1.9 ms on a phone layout)
- **Things he does NOT want:** online payment, accounts, backend, removing photo backgrounds

---

## 📄 Pages & Content
- **Routes (real URLs since Dec 10, for SEO; `src/router/Router.jsx` on the History API):** `/` Home (hero, "Mirva's picks" hanging from a draped chain, story, how-to-order, reviews teaser, contact clasp) · `/shop/` (one group per category on the side chain, sticky filter chips, clasp + WhatsApp at the end) · `/product/<code>/` · `/reviews/` · `/#story`, `/#how-to-order`, `/#reviews-preview`, `/#contact` (scroll to that charm on Home). Old hash links (`#/shop`, `#/product/3`, `#/contact`) still work: they are moved to the real URL on load
- **SEO (Ahmed, Dec 10):** `scripts/Prerender.mjs` runs after `vite build` and writes `dist/<page>/index.html` for every page (Arabic title, description, canonical, link preview with a 1200×630 photo per product, JSON-LD: OnlineStore, WebSite, Product + Offer, breadcrumbs), `404.html` (noindex) and `sitemap.xml` (needs `SITE_URL`, set by the deploy workflow). No robots.txt while the site lives under `/Mirva-jewels/` (crawlers only read it at a domain root): the sitemap is submitted in Google Search Console instead. `/reviews/` is noindex while every review is a marked sample. Verification code: `googleSiteVerification` in `src/data/Config.js`. The Arabic home title carries "Mirva Jewels" in Latin letters for brand searches
- **Featured pieces:** `featured` codes in `src/data/Config.js` (up to 4)
- **How to order (Home):** 3 steps, each with a small live demo that plays once when it scrolls into view (`src/components/HowToDemos.jsx`): pieces going into the bag, the real Arabic WhatsApp message typing itself (built by `cartMessage`), and confirm → InstaPay → delivery. Final frame shows at once under reduced motion
- **Main CTA:** cart → "اطلبي على واتساب" (prefilled Arabic order message to wa.me/201036318517)
- **Payment:** InstaPay after the order is confirmed on WhatsApp. No online payment
- **Products:** 12, edited by hand in `products/<code>/info.txt` + photos `1.jpg, 2.jpg...`, optional `spin/01.webp...` for a 360° viewer
- **Copy:** Egyptian colloquial Arabic written by Claude + full English (every section, products included)

### Product list (code, name, EGP)
1 غوايش الدوريكا والحمصات المفرغة 180 · 2 إسورة البامبو المنقوشة 350 · 3 إسورة الميدالية الباروك بمفصلة 350 · 4 غويشة شبك خليجي مفرغة 350 · 5 عقد الشال بالليرة 680 · 6 غوايش البامبو المزخرفة 180 · 7 طقم الثريا (الشلال) 880 · 8 طقم إسورة ورق الشجر + خاتم 380 · 9 طقم إسورة وخاتم الدوامة 380 · 10 انسيال Extra 380 · 11 طقم كف عريض مفرغ + خاتم 650 · 12 إسورة عريضة مفرغة باروك + خاتم 650

---

## 🖼️ Images & Media
- **Photos:** placeholders (product number in gold on onyx) until the owner uploads
- **Background video (glass site, Ahmed, Dec 10):** `assets/video/hero.mp4` plays fixed behind every page (`SiteBackdrop.jsx`, state in `utils/Backdrop.js`): clear behind the home hero, under a veil tied to the content (`.page-veil`: everything after the hero, inner pages, footer) so text never sits on a thin veil. Softened in proportion to how much the screen enlarges it (none on phones). Still frame under reduced motion, no video under Save-Data, pause button next to the theme toggle (in the menu under 360px), remembered. Monogram in the hero when there is no video. iPhone (Ahmed's report, Dec 10): never make the `<video>` itself transparent or hidden (iOS will not start a video it counts as hidden; the fade is a cover, `.site-backdrop::before`). When autoplay is refused (Low Power Mode refuses every video), the hero shows the monogram, the pause button becomes a play button, and the visitor's next tap or key starts it (`setBackdropRefused` in `utils/Backdrop.js`). Current file: 576×766 CapCut AI export, black end card trimmed (ends at 10.1 s); still has the CapCut/Ai marks and "Mirva jewels" text. Ideal (see AI labels below): real footage of her pieces, 1080×1440 or larger, 3:4, no overlaid text, ~10 s, no audio, under 8 MB (see `assets/video/README.md`)
- **AI labels (Ahmed to decide with the owner, Dec 10):** the background video carries CapCut's "CapCut Ai" and "Ai" marks, and product photos 5 and 7 an "Ai" mark: they say the images are AI generated. Never crop, blur or paint them out on our own: photorealistic AI jewellery shown as the shop's pieces must not pass for real photos. The fix is real photos / footage, or a clean export plus a clear disclosure, decided by the owner. (The logo seal drops the generator's mark from the logo only: a logo depicts nothing real)
- **First-screen speed (pre-delivery, Dec 10):** the background video starts loading only after the page has loaded and the browser is idle, then fades in (`usePageLoaded` in `SiteBackdrop.jsx`). The logo ships as `logo-160.webp` / `logo-512.webp` (`logoSet` in `media.json`). `scripts/Prerender.mjs` preloads the first image of each page (the navbar logo, the shop's first card, a product's first photo; none for a piece with a 360 view). The preload and the `<img>` must ask for the same srcset and sizes or the photo downloads twice, so both come from `src/utils/ImageSets.js`: change them there only. First-screen (eager) photos show as soon as they decode, and only lazy ones fade in. Gallery thumbnails reuse their slide's file. Lighthouse mobile: home 99, shop 97, product 80 to 81 (its 258 KB main photo is the limit)
- **Light-mode accent:** oklch(0.44 0.095 75), one step deeper than the first pearl palette, so small gold text keeps AA on the veiled video
- **Who uploads later:** the owner / Ahmed, directly on GitHub. The build (`scripts/build-products.mjs`) converts everything to WebP

---

## 🚀 Delivery
- **Platform:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`), on every push to `main`
- **Domain:** GitHub Pages link for now
- **EmailJS:** no
