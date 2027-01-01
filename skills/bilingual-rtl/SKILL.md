---
name: bilingual-rtl
description: Ahmed's rule that every site ships in Arabic and English with real RTL. Use on every new site and whenever UI text, layout direction, fonts, or navigation are touched.
---

# Bilingual Arabic + English with real RTL

Every site ships in both languages with a visible language switch. Arabic is not mirrored English; it is designed RTL. This skill overrides anything in the design skills that assumes LTR or Latin-only fonts.

## 1. Text lives in translation files only

- React: `react-i18next` + `i18next` (allowed by default for this)
- Files: `src/i18n/ar.json` and `src/i18n/en.json`, identical keys. A missing key is a bug
- Plain HTML: one `translations.js` object `{ ar: {...}, en: {...} }` and a small switcher, no library
- No UI string hardcoded in a component, including `alt`, `aria-label`, button labels, form errors, and meta tags
- Client-editable values (prices, phone, links) stay in the client config file, not in translations

## 2. Switching language

- On change, set `<html lang="ar" dir="rtl">` or `<html lang="en" dir="ltr">` at runtime
- Save the choice in `localStorage` (wrap in try/catch); first visit uses the default language from the config file
- Switch shows the OTHER language name in its own script: `English` on the Arabic site, `العربية` on the English site. No flags
- Update `document.title` and meta description on switch

## 3. Real RTL layout

- Use logical properties only:
  - Tailwind: `ms-* me-* ps-* pe-* start-* end-* text-start text-end`, `rtl:` / `ltr:` variants when needed
  - CSS: `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`
  - Never `left` / `right` / `ml-` / `mr-` / `pl-` / `pr-` for layout
- Flip in RTL: arrows, chevrons, back/next icons, progress direction, slider and carousel direction, horizontal scroll animations, drawer side
- Do NOT flip: logos, play buttons, media controls, clocks, charts' number axes, phone numbers, brand marks
- Numbers, prices, phone numbers, emails, and URLs inside Arabic text: wrap in `<bdi>` or `dir="ltr"` so they do not scramble
- GSAP / Motion `x` values: multiply by `dir === "rtl" ? -1 : 1`
- Lenis and scroll-driven animations must be tested in both directions

## 4. Typography

- Pick an Arabic font and a Latin font as a deliberate pair (similar weight and x-height feel). Good Arabic options: IBM Plex Sans Arabic, Alexandria, Readex Pro, Tajawal, Cairo, Reem Kufi (display), Noto Kufi Arabic, Almarai, El Messiri (display)
- Apply by language: `:lang(ar) { font-family: var(--font-ar) }`, `:lang(en) { font-family: var(--font-en) }`
- Self-host fonts with `font-display: swap`
- Arabic needs more line-height than Latin (about 1.7 to 1.9 for body) and slightly larger size at the same visual weight
- Never use negative letter-spacing or `uppercase` on Arabic text. Tracking rules in the design skills apply to Latin only
- Avoid italic for Arabic emphasis; use weight or color

## 5. Content

- Arabic copy is written in natural Arabic for the client's audience (Egyptian or Modern Standard, as the client wants), not translated word by word
- Keep both versions the same length on screen as far as possible; test that Arabic headlines do not overflow
- Dates, prices and counts are formatted by language with `Intl.DateTimeFormat` and `Intl.NumberFormat`, never typed by hand. Use one digit style across the Arabic site (`ar-EG-u-nu-latn` gives 123, `ar-EG` gives ١٢٣): ask Ahmed once and record it in `LOCAL-CLAUDE.md`

## 6. SEO

- `<link rel="alternate" hreflang="ar">` and `hreflang="en"` when the languages have separate URLs
- Meta title, description, and `og:` tags exist in both languages

## 7. Done checklist

- [ ] Both JSON files have the same keys (run `/i18n-check` if the i18n Sync plugin is installed)
- [ ] Switching language flips `lang` and `dir`, and the page has no horizontal overflow at 375px in both
- [ ] All directional icons and sliders flip; logos and numbers do not
- [ ] No `left`/`right`/`ml-`/`mr-` used for layout (search the code)
- [ ] Arabic and English fonts both load and look balanced
