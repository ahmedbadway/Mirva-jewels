---
name: redesign
description: How to redesign or modernise an existing site without losing its brand, content, SEO or tracking. Use when Ahmed asks to improve, refresh or rebuild a site that already exists.
---

# Redesign

`design-rules` says what good looks like. This says how to get there safely.

## 1. Choose the mode

- **Preserve:** same brand, better execution. The default when structure, content and SEO are sound.
- **Overhaul:** new look on the same content. When the structure or the phone version is broken.
- **New brand:** treat as a new site.

If Ahmed's message does not say, ask once: keep the brand, or start fresh visually?

## 2. Audit before touching

Screenshot every page on phone and desktop, then write down:

- Brand: colours, fonts, logo, radii, tone of voice
- Page tree, navigation, main paths to contact or purchase
- What works and stays; what is weak and goes (use `design-rules` §8)
- Titles, descriptions, structured data, `og:` tags, URLs that rank
- Missing: 404 page, skip link, form validation, empty/loading/error states, dead links

Show Ahmed the list as Issue | Where | Fix, then mockups (CLAUDE.md, mockup first).

## 3. Change in this order, stop when it is enough

1. Fonts and type scale
2. Spacing and rhythm
3. Colour clean-up, brand accent kept
4. Hover, press, focus and other states
5. Hero and key sections
6. Replace whole blocks only when they cannot be saved

## 4. Never change without asking

- URLs, anchors, main nav labels
- Form field names and order, analytics events and the IDs they use
- Logo, legal and consent text, the client's own wording

## 5. Rules

- Keep the framework and styling system. Check `package.json` and the Tailwind version first.
- Never lose accessibility that already works.
- Small reviewable commits; test after each.
- Before and after screenshots in the PR.

## Sources

Shortened on 2026-12-24 from `redesign-skill` and taste-skill §11 (originals in the `ahmedbadway/Ahmed-SR` repo at commit `aab0d19`).
