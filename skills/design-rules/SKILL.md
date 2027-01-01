---
name: design-rules
description: Ahmed's one design rulebook for every site - layout, type, colour, copy, components, everyday motion and the AI-look bans. Read before designing, building or reviewing any page.
---

# Design rules

One rule per question. CLAUDE.md, LOCAL-CLAUDE.md, `client-image-system` and `bilingual-rtl` win over this file. A section of `design-directions` changes only the rules it names.

Rules about tracking, uppercase and italics are for Latin text only.

## 1. Before code

**On a site that is already approved**, these rules never change the look by themselves. Fix what nobody sees as design (contrast, touch, states, line breaks), list what would change the look, and let Ahmed decide.

1. Read the room: page kind, audience, words Ahmed used, references, existing brand. Trust-first sites (clinics, public services) get calmer layout and motion than the taste of the day.
2. State the design read in one line: *"Reading this as: [page] for [audience], [vibe], direction: [one from design-directions, or none]."*
3. Layout first, without colours or fonts. Then remove: hide everything except the one main thing, and delete whatever the page does not miss. Detail and motion come last.
4. Familiar pages keep familiar layouts: a shop should work like the shops people already use. Spend originality on pictures, type, colour and one signature moment.
5. **Two-step reflex check.** If someone could guess the palette and style from the client's field alone, rework it. If they could guess it from "that field, but avoiding the cliché", rework it again.
   **Swap test:** put another client's name and logo on the page. If it still fits, it is too general: take shapes, textures, colours and details from this client's own trade, tools and materials.
6. Do not repeat the previous project's palette, font pair or hero layout.

## 2. Layout

- One thing is seen first on each screen. Squint: if two things stand out, quieten one. Cropping in on the best part of a picture usually beats adding an element.
- **Hero:** fits the first screen with the CTA visible. Headline 2 lines at most on desktop, subtext 20 words at most, one main CTA and at most one secondary. At most 4 text elements. It needs a real visual, not a gradient blob. Logos, stats and trust lines go below it. A stranger can say what is offered and what to do next within 3 seconds.
- Prefer a split, offset or asymmetric hero. Centre it only when the message itself is the design.
- Nav on one line on desktop, 80px high at most.
- One job per section: a short headline (about 8 words), up to 25 words of text, one visual or one CTA. Each section answers a question the page has not answered yet, and shows proof (a picture, a real example, a real number). If it repeats, delete it.
- Vary the sections: 8 sections use at least 4 different layouts, and image-beside-text never runs 3 times in a row. Headline and its paragraph stack; do not float a small paragraph in the opposite corner.
- Spacing has rhythm: tight inside a group, at least double between groups, more above a heading than below it.
- Cards only when elevation means something; try spacing first. Never a card inside a card. Bento has exactly as many cells as there is content, and 2 or 3 of them carry an image or a tint.
- More than 5 similar items: group them, or use tabs, a carousel or a card grid, not a long list with a line under every row.
- Grid for two dimensions, flex for one. Content width about 1200 to 1400px. State the under-768px layout of every multi-column block.
- `min-height: 100dvh`, never `100vh`. Small named z-index scale, never 9999.
- One radius system for the site: cards 12 to 16px at most, pills fine for buttons and tags. Nested corners: inner radius = outer radius - border - padding, never below half the outer one.
- Align by eye: play icons, arrows in buttons and icons beside text often need 1 or 2px. Text of different sizes on one line aligns on the baseline.

## 3. Type

- About 6 sizes for the whole site, body 16px or more: go up by about 1.5 and down by about 1.2 (11 for tags only, 13, 16, 24, 36, 54). Headlines fluid with `clamp()`, 6rem at most.
- Latin: headline line-height about 1.1, body 1.6, tracking never tighter than -0.04em. Arabic values are in `bilingual-rtl`.
- Body 65 to 75 characters wide, regular weight, aligned to the start. `text-wrap: balance` on headings, `pretty` on paragraphs.
- Choose the font for the brand. These now read as AI defaults, so not by habit: Inter, Roboto, Open Sans, Geist, Space Grotesk, Instrument Sans, Bricolage Grotesque, JetBrains Mono, Space Mono, Fraunces, Instrument Serif, Playfair Display. A serif only when the brand is truly editorial, luxury or heritage and you can say why this one.
- Pair fonts that clearly differ, or use one family in several weights.
- Emphasis in a headline is weight or colour. No single italic word, no odd word in another font.
- `tabular-nums` for prices, totals and counters.
- Small fixes that show care: `text-underline-offset: 0.2em`; `line-height: 0` on `sup`; card titles clamped to 2 lines; long file names cut in the middle; a tab that turns bold keeps its bold width reserved, so the row does not shift. Latin labels in buttons centre better with `text-box: trim-both cap alphabetic`; never on Arabic, it ignores the dots and tails.

## 4. Colour

- OKLCH tokens, one accent for the whole site, on what people should tap. Roughly 60% background, 30% its shades, 10% accent, unless the brand calls for a bolder page.
- Look for the accent in the brand or the product. When the product is the brightest thing (gold, food), keep the accent quieter than it.
- **Choosing it:** two colours that get along, then the one the page is missing. Warm page, cool accent; cool page, warm accent. Dark page, bright accent; light page, deep accent. Use it once and big, on what must be seen first, with everything else neutral. Starting sets are in `design-directions`.
- Two colours fighting: lower the chroma of one.
- Shades of one colour keep the same hue: step lightness by about 0.1 and raise chroma slightly as they darken. A set of coloured tags shares one lightness, so one text colour reads on all.
- An accent is often too light or too vivid for small text: use it for shapes and fills, and make a darker (or lighter) `--accent-text` token for words.
- Neutrals lean slightly to the brand's own hue. Do not mix warm and cool greys. Gradients interpolate `in oklch`.
- **No default cream page** (beige, sand, "paper") and no default beige + brass + espresso for premium brands, unless the brand really owns those colours. Warmth comes from accent, type and pictures.
- No automatic purple or blue glow, no neon, no gradient text, no pure black or white.
- **Light and dark:** both designed. In dark, things in front are lighter, shadows give way to lighter surfaces and thin translucent borders. Brand colours are toned down a little. A page never flips theme between sections.
- A scrim over a photo fades out slowly (eased stops), so nobody sees where it ends. Grain over a big gradient hides banding.
- **Contrast:** 4.5:1 for text and placeholders. 3:1 only for text from 24px, or from 18.66px bold, and for icons, input borders and focus rings. Check buttons and forms in both themes. When it is close, go darker (lighter in dark mode).
- Shadows are tinted, never plain black. Layer two or three small ones instead of one big one. A card gets a border or a soft wide shadow, not both. Borders are translucent, not solid hex, so they sit on any surface.

## 5. Components

- Every interactive element has hover, active, visible focus, loading, empty and error states. Every error and empty state offers a next step.
- Buttons say what they do in 1 to 3 words, on one line. One label per intent across the page: do not mix "Contact us" and "Let's talk". The confirmation uses the button's own word: «احجز» then «تم الحجز», not «تم الإرسال». Tap area 44px or more, by a pseudo-element when the icon is small. The main CTA is bigger than feels normal. Delete sits far from save.
- Forms: label above the field, never a placeholder as label; error below it, shown after the person leaves the field. Inputs 16px or more, or iPhones zoom. Real `<form>` so Enter submits; the button is disabled and relabelled while it sends; a failed request says what happened and offers a retry. Right keyboard: `type="email"`, `type="tel"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `enterkeyhint`. Never block pasting.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`. Nothing depends on hover.
- Touch: `:active` states with a transparent tap highlight, `touch-action: manipulation` on buttons, `scroll-snap` and a faded edge on carousels. No dead gaps between menu links.
- Images reserve their space with `aspect-ratio`. Product shots on white: `mix-blend-mode: multiply` in light mode, a real cut-out for dark. A short loop is a muted video with a poster, never a GIF.
- **Real content breaks layouts.** Try every card, list and heading with a very long name, a very short one and a missing value, in both languages. Text wraps or clamps (`min-width: 0` on flex children), and an empty field hides its label too.
- Toasts pause while hovered or focused.
- Phosphor icons, one weight that matches the text beside them. No hand-drawn SVG illustrations.
- Sheets: `overscroll-behavior: contain`. Anchors: `scroll-margin-top`. Menus and popovers must not be clipped by `overflow: hidden`; use `<dialog>` or the popover API.
- **Selling pages:** product, price, buy button, then facts. Repeat the buy button after major sections. Answer delivery, payment and returns near it. Sell the result, not a feature list. Few choices, one of them marked as recommended. Put the strongest points first and last, and design the thank-you moment. Persuade with facts only: no fake scarcity, countdowns, decoy prices or guilt.

## 6. Copy and proof

- Plain, specific sentences. No "Elevate", "Seamless", "Unleash", "Next-Gen", and no cute lines that mean nothing. Re-read every visible string in both languages before delivery.
- **Only real numbers, reviews, names, logos and stock counts.** Missing ones are `[PLACEHOLDER]` or left out, never invented to look believable.
- Quotes 3 lines at most, with name and role.
- No em-dash or en-dash in UI copy: use a period, comma or hyphen.

## 7. Everyday motion

Scenes, scroll-telling, gestures and video are in `interactive-motion`.

- Each motion explains something: where it came from, that a tap worked, what to look at. Otherwise leave it out. The more often it is seen, the less it moves; nothing moves on keyboard navigation.
- Press 100 to 160ms, tooltips and popovers 125 to 200ms, menus 150 to 250ms, modals and drawers 200 to 500ms. First load and scroll reveals up to about 800ms, never blocking use. Exits shorter than entrances.
- Entering and leaving: `cubic-bezier(0.23, 1, 0.32, 1)`. Moving across the screen: `cubic-bezier(0.77, 0, 0.175, 1)`. Never `ease-in` for UI. No bounce on everyday controls.
- Buttons scale to 0.97 when pressed. Things appear from scale 0.95 and opacity 0, never from 0. Popovers grow from their trigger, modals from the centre. Hover grows 2% at most, in about 150ms.
- Steps slide in from the direction of travel. A counter moves only the digits that change. A wrong field shakes once as well as turning red (colour only under reduced motion). When a panel slides in, its contents do not animate again.
- Turn transitions off while the theme changes.
- Stagger 30 to 80ms. Do not give every section the same fade-up.
- Name the properties, never `transition: all`. Animate `transform` and `opacity`; `clip-path`, `filter` and colour when they earn it. Never `top`, `left`, `width` or `height`, except an accordion's height (`interpolate-size: allow-keywords`; where it is not supported it simply opens).
- Content is visible without JavaScript; a reveal only enhances it.
- No `scroll` event listeners: IntersectionObserver, CSS scroll-driven animation or the library's own tool.
- One marquee per page at most. One signature effect per page.
- Backdrop blur and grain only on fixed or small layers, never on long scrolling content.

## 8. The AI look: do not ship

- A near-black page with one bright green or orange accent; every block the same rounded card with the same grey shadow
- Three equal icon cards; the big-number stats block as a template; a card border around everything
- A small uppercase label above every heading (1 per 3 sections at most, hero included); section numbers (01 / 02) unless it is a real sequence
- Coloured stripe on one side of a card; diagonal stripe backgrounds; decorative grid lines, dots, crosshairs
- Decorative glass, sparkle icons, pulsing dots, custom cursors
- Dither, ASCII, chrome logos, Renaissance or Monet paintings used as a mood; decorative flowcharts
- A full stop after a short headline; monospace everywhere; the same sentence said twice
- Fake app screens built from divs; tags or fake credits laid over photos
- "Scroll" cues, version labels, city/time/weather strips, word strips like "BRAND. MOTION. WEB."
- Rotated side text, vague poetic labels ("Field notes")

A brand reason that you can say in one sentence allows any of these. Record it in LOCAL-CLAUDE.md.

## 9. Final design pass

Look at real screenshots at 375, 768 and 1440px, both languages, both themes. Fix in this order: contrast, overflow, section 8, type, spacing, motion. Report as Issue | Where | Fix. Then answer:

1. What is seen first on each screen?
2. How many font sizes, accents and radii are there?
3. Do the hero, nav and buttons keep to sections 2 and 5?
4. What was removed?
5. Does it pass the swap test (section 1)?
6. Which screen is the weakest? Put it beside the same screen on a strong real site in the field, name the biggest difference, and fix it.
7. Would a stranger say "AI made that"? If yes, it is not done.

## Sources

Merged on 2026-12-24. The full originals are in the git history of the `ahmedbadway/Ahmed-SR` repo at commit `aab0d19`.

| Source | Mostly in |
|---|---|
| taste-skill (`skills/taste-skill/taste-skill`) | 1, 2, 3, 4, 6, 8 |
| Impeccable lite (`skills/impeccable`) | 1, 4, 8, 9 |
| Emil Kowalski's design engineering (`skills/emil-design-eng`, animations.dev) | 7 |
| TikTok @charles.unemployed (133 design videos reviewed 2026-12-24; he credits Emil Kowalski, Josh Puckett, Dan Liu, Diego Haz and others), including the design-craft and motion-craft plugins | 1, 2, 3, 4, 5, 7, 8 |
| Added 2027-01-01: frontend-design (`anthropics/skills`), taste-skill 2.6, web-design-guidelines (`vercel-labs/agent-skills`). Left out: taste's minimum of 8 sections, English-only typography rules, their scripts and hooks | 1, 2, 5, 8, 9 |
| WCAG 2.2 AA (large text sizes corrected: the originals said 18px) | 4 |
