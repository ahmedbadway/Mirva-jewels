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
- **Logo:** "MJ" gold monogram. Interim SVG at `assets/logo/logo.svg` until the real file is uploaded with the same name
- **Brand colors:** black and gold only. Dark (default) = near-black onyx + gold. Light = pearl with ink text + antique gold. No plum, no pink (Ahmed, Dec 2026 redesign)
- **Vibe:** luxurious and deep
- **Design direction:** Taste alone. Black + gold, a realistic gold cable chain as the spine of the site
- **Shape rule:** everything pressable is a pill or a circle; every surface (cards, panels, images) is 14px (`rounded-card`)
- **Motion level:** medium-high. "The gold chain": a cable chain down the side of Home and Shop that grows as you scroll (pure CSS scroll-driven animation; drawn in full where unsupported or with reduced motion). Each section hangs on it as a charm (drop, coin, locket, numbered medallions, onyx bezel, lobster clasp at the end) that lights and swings once. Inner pages get a fine chain at the edge
- **Buttons:** gold bar with a light sweep, onyx in a gold bezel whose rim turns on hover, a gold glint where the finger presses; add to cart flies the photo into the bag (pattern from motion.dev "Add to basket" on 21st.dev)
- **Default language on first visit:** ar
- **Default theme on first visit:** dark (brand)
- **Fonts:** Alyamama (Arabic display) + Marcellus (Latin display) + IBM Plex Sans Arabic (body, Arabic + Latin), self-hosted in `public/fonts/`
- **Performance:** must stay smooth on mid-range Android. Real backdrop blur only on nav, drawer, hero panel, menu and toast. No Motion/Lenis; the chain growth is CSS, charms use one IntersectionObserver
- **Things he does NOT want:** online payment, accounts, backend, removing photo backgrounds

---

## 📄 Pages & Content
- **Routes:** `#/` Home (hero, "Mirva's picks" hanging from a draped chain, story, how-to-order, reviews teaser, contact clasp) · `#/shop` (one group per category on the side chain, sticky filter chips, clasp + WhatsApp at the end) · `#/product/<code>` · `#/reviews` · `#/how-to-order` and `#/contact` (scroll to that charm on Home)
- **Featured pieces:** `featured` codes in `src/data/Config.js` (up to 4)
- **Main CTA:** cart → "اطلبي على واتساب" (prefilled Arabic order message to wa.me/201036318517)
- **Payment:** InstaPay after the order is confirmed on WhatsApp. No online payment
- **Products:** 12, edited by hand in `products/<code>/info.txt` + photos `1.jpg, 2.jpg...`, optional `spin/01.webp...` for a 360° viewer
- **Copy:** Egyptian colloquial Arabic written by Claude + full English (every section, products included)

### Product list (code, name, EGP)
1 غوايش الدوريكا والحمصات المفرغة 180 · 2 إسورة البامبو المنقوشة 350 · 3 إسورة الميدالية الباروك بمفصلة 350 · 4 غويشة شبك خليجي مفرغة 350 · 5 عقد الشال بالليرة 680 · 6 غوايش البامبو المزخرفة 180 · 7 طقم الثريا (الشلال) 880 · 8 طقم إسورة ورق الشجر + خاتم 380 · 9 طقم إسورة وخاتم الدوامة 380 · 10 انسيال Extra 380 · 11 طقم كف عريض مفرغ + خاتم 650 · 12 إسورة عريضة مفرغة باروك + خاتم 650

---

## 🖼️ Images & Media
- **Photos:** placeholders (product number in gold on onyx) until the owner uploads
- **Hero video:** `assets/video/hero.mp4` (owner adds it; logo poster until then). Keep it under ~8 MB, 720p, no audio
- **Who uploads later:** the owner / Ahmed, directly on GitHub. The build (`scripts/build-products.mjs`) converts everything to WebP

---

## 🚀 Delivery
- **Platform:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`), on every push to `main`
- **Domain:** GitHub Pages link for now
- **EmailJS:** no
