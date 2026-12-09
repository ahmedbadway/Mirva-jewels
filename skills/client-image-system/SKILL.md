---
name: client-image-system
description: Ahmed's client-swappable image system. Use on every new site and whenever images are added, moved, or referenced. The client replaces any image by uploading a same-named file on GitHub; the build converts it to WebP automatically.
---

# Client Image System

Every site is built so a non-technical client can replace any image from GitHub on a phone. No code changes, ever. This skill overrides any image advice in the design skills (no picsum, no Unsplash, no image-gen URLs in shipped code).

## 1. Folders

```
public/
  image/            <- client uploads here (originals, committed)
    README.md       <- Arabic guide for the client (never deployed)
  img/              <- GENERATED WebP output (git-ignored, never committed)
  video/            <- videos, if any
scripts/
  ConvertImages.mjs <- copy from this skill: skills/client-image-system/scripts/ConvertImages.mjs
```

Add to `.gitignore`:
```
public/img/
```

## 2. Naming

- One fixed, descriptive, kebab-case name per slot that says where it appears: `hero-box`, `about-portrait`, `gallery-1` ... `gallery-6`, `review-1`
- Always include `logo` (transparent PNG) and `og-image` (1200 x 630, link previews on WhatsApp / Instagram / Facebook)
- The client may upload `.jpg`, `.jpeg`, `.png`, or `.webp`. Only the name matters
- The script forgives capitals, spaces, and ` (1)` copies, but the README still teaches the exact name

## 3. Automatic WebP conversion

- Copy `skills/client-image-system/scripts/ConvertImages.mjs` into the project's `scripts/` folder (do not rewrite it)
- `npm install -D sharp` (allowed by default for this purpose)
- package.json: `"prebuild": "node scripts/ConvertImages.mjs"`
- Output per slot: `img/<name>.webp` (max 1920px), `img/<name>-800.webp` (phones), plus `img/og-image.jpg` and `img/logo.png`
- If two files share a slot, the newest commit wins. This needs `fetch-depth: 0` on `actions/checkout`
- Plain HTML sites (no Vite build): the deploy workflow runs `node scripts/ConvertImages.mjs --src public/image --out _site/img` in the stage step, after `npm install sharp`
- iPhone `.heic` is skipped with a warning. The README tells the client how to send JPG instead

## 4. Using images in code

React:
```jsx
const img = (name) => `${import.meta.env.BASE_URL}img/${name}.webp`;
const imgSm = (name) => `${import.meta.env.BASE_URL}img/${name}-800.webp`;

<img
  src={img("hero-box")}
  srcSet={`${imgSm("hero-box")} 800w, ${img("hero-box")} 1920w`}
  sizes="(max-width: 768px) 100vw, 50vw"
  alt={t("hero.imageAlt")}
  width={1000}
  height={1000}
  loading="eager"
/>
```

- Put the helper in `src/utils/Images.js`; never hardcode image paths inside components
- Every slot locks its shape: `aspect-ratio` + `object-fit: cover`, so a new photo never moves the layout
- If an image fails to load, show an on-brand fallback block (use `onError`), never a broken-image icon
- `loading="lazy"` below the fold, `eager` for the hero
- Meta tags point to `img/og-image.jpg`; favicon points to `img/logo.png`

## 5. Placeholders on day one

Ship the site with a temporary image already sitting at every slot name in `public/image/`, so the site looks finished before the client sends anything. Use the brand colors with the slot name written on it, or a neutral photo. Never leave a slot empty.

## 6. The Arabic README (required): `public/image/README.md`

Written in simple Egyptian Arabic for someone who has never used GitHub. Sections, in this order:

1. **القاعدة الأهم:** الاسم لازم يبقى مطابق. Table of right vs wrong:

| صح | غلط | ليه |
|---|---|---|
| `hero-box.jpg` | `Hero-Box.jpg` | الحروف الكبيرة بتفرق |
| `hero-box.jpg` | `hero box.jpg` | من غير مسافات |
| `hero-box.jpg` | `hero-box (1).jpg` | من غير أرقام زيادة |
| `hero-box.jpg` | `hero-box.heic` | صور الآيفون لازم تتبعت JPG |

   Note that jpg, jpeg, png, and webp are all fine. The site converts them by itself.

2. **إزاي تغير صورة من GitHub (موبايل أو كمبيوتر):**
   افتح الريبو ← `public` ← `image` ← **Add file** ← **Upload files** ← اسحب الصورة بنفس الاسم ← **Commit changes** ← استنى حوالي دقيقتين.
   لو رفعت الصورة بامتداد مختلف عن القديمة (مثلاً `.png` بدل `.jpg`)، امسح القديمة.

3. **صور الآيفون:** Settings ← Camera ← Formats ← **Most Compatible**، أو ابعت الصورة لنفسك على واتساب وارفعها من هناك.

4. **جدول لكل صفحة:** اسم الصورة | المقاس المقترح | الشكل (مربع / طولي 4:5 / ستوري 9:16 / عرضي 16:9) | بتظهر فين بالظبط (in plain words the client understands).

5. **الكاش:** الصورة القديمة ممكن تفضل ظاهرة لحد 10 دقايق. لتحديث صورة اللينك على واتساب: https://developers.facebook.com/tools/debug/ ← حط لينك الموقع ← **Scrape Again**.

6. **نصيحة الشكل:** خلي الصورة الجديدة بنفس شكل القديمة. مش محتاج تصغرها، الموقع بيعمل كده لوحده.

## 7. Done checklist

- [ ] Every image used in code has a row in the README, and every README row is used in code
- [ ] Every slot has a placeholder file in `public/image/`
- [ ] `public/img/` is git-ignored and the build creates it
- [ ] Only `public/image/README.md` is excluded from the deploy
- [ ] Swapping one image locally does not shift the layout at 375px
