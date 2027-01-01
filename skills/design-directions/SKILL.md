---
name: design-directions
description: Four optional visual directions (soft premium, editorial minimal, brutalist Swiss, Awwwards scroll), plus colour starting sets and named looks. Read when choosing the look of a new site, then follow one section only.
---

# Design directions

Pick one, or none. `design-rules` stays in force except where a direction says **Changes**. State the choice in one line and record it in LOCAL-CLAUDE.md. Never mix two.

Every direction ships light and dark, Arabic and English. The colours come from the client's brand, not from this file.

| Direction | Fits | Avoid for |
|---|---|---|
| Soft premium | beauty, wellness, lifestyle, premium services | data-heavy pages |
| Editorial minimal | studios, architecture, writers, quiet luxury | playful or sale-driven shops |
| Brutalist Swiss | creative portfolios, events, fashion, tech | clinics, weddings, older audiences |
| Awwwards scroll | launches, one-product stories, agencies | shops and clinics where people want a fast answer |

## Soft premium

- Large calm spaces (sections 96 to 160px), one soft light source, wide diffused shadows with no border.
- Double-bezel frame for one or two key pieces: an outer tray with a faint fill and 6 to 8px padding, an inner plate, concentric corners.
- Main button is a pill; its arrow sits in its own small circle at the end side and moves slightly on hover. Mirror it in Arabic.
- Nav may float as a pill with a full-screen menu whose links arrive one after another.
- Reveals 600 to 800ms, `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Changes:** radius up to 32px on the outer frame; glass allowed on the nav and one feature.

## Editorial minimal

- Type does the work: strong size contrast between headline and text, narrow text column, wide margins.
- Flat surfaces, thin borders, almost no shadow. Radius 8 to 12px, buttons 4 to 6px.
- One quiet accent. Real photographs, slightly desaturated.
- Motion nearly invisible: 12px rise and fade over 600ms, once.
- Arabic gets its contrast from weight and size, with a display face such as Reem Kufi or El Messiri.
- **Changes:** a serif Latin headline is allowed when it suits the brand. Cream is still not the default page.

## Brutalist Swiss

- Visible grid with 1 or 2px lines, square corners, huge heavy sans headlines, large empty areas beside dense blocks.
- Two neutrals and one strong accent. No gradients, no soft shadows, no glass.
- Small mono text for real data only: price, date, size. No invented codes, fake coordinates or barcodes.
- Arabic headlines: the heaviest weight of a Kufi or grotesque face, line-height 1.2 or more, never squeezed or letter-spaced.
- Motion: hard cuts and fast wipes, 150 to 250ms.
- **Changes:** radius 0; grid lines allowed as structure; Latin headlines may go past 6rem and be uppercase.

## Awwwards scroll

- Needs GSAP + ScrollTrigger: ask Ahmed before adding it. Do not mix GSAP and Motion in one component.
- Plan the page as a story: each pinned moment shows one idea. At most 2 pinned scenes per page, and the CTA is reachable without passing them.
- Choose from: pinned title with moving gallery, stacking cards, image growing to full width, words lighting up as you scroll, horizontal pan.
- Mockup first, as video (see `interactive-motion`).
- **Changes:** longer motion tied to scroll; the hero may be centred over a full image.

Pin and scrub start at `"top top"`; starting earlier shows half a scene. `gsap.matchMedia` cleans up by itself and leaves a normal readable layout under reduced motion and on small screens:

```jsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Pass dir from the language hook so the scene rebuilds on a language switch.
export function HorizontalPan({ dir, children }) {
  const wrap = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => track.current.scrollWidth - wrap.current.clientWidth;
      gsap.to(track.current, {
        x: () => distance() * (dir === "rtl" ? 1 : -1),
        ease: "none",
        scrollTrigger: {
          trigger: wrap.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, [dir]);

  return (
    <section ref={wrap} className="overflow-x-auto md:motion-safe:overflow-hidden">
      <div ref={track} className="flex md:min-h-[100dvh] items-center">{children}</div>
    </section>
  );
}
```

Stacking cards need no library: `position: sticky; top: 0` on each card.

## Colour starting sets

For a client with no brand colours yet. Two colours that agree plus one accent, sampled from real layouts, with contrast measured. Each set is one theme: design the other one from the same hues. Change them to fit the client; never paste a set twice.

| Page | Text | Accent | Text on page | Label on an accent button |
|---|---|---|---|---|
| Navy `oklch(0.27 0.071 263)` | Cream `oklch(0.93 0.019 80)` | Amber `oklch(0.82 0.148 74)` | 12.1 | Navy, 8.3 |
| Blush `oklch(0.88 0.050 3)` | Deep wine `oklch(0.27 0.089 5)` | Green `oklch(0.72 0.228 143)` | 10.4 | Wine, 6.8 |
| Butter `oklch(0.89 0.122 89)` | Chocolate `oklch(0.27 0.058 46)` | Cobalt `oklch(0.42 0.192 263)` | 10.9 | Butter, 6.3 |
| Off-white `oklch(0.93 0.010 87)` | Olive `oklch(0.31 0.067 117)` | Bougainvillea `oklch(0.61 0.215 348)` | 10.3 | Large text only, 3.4 |
| Pistachio `oklch(0.84 0.083 129)` | Ink `oklch(0.18 0 0)` | Raspberry `oklch(0.60 0.234 11)` | 11.9 | Large text only, 4.2 |
| Deep teal `oklch(0.34 0.058 207)` | Bone `oklch(0.98 0.011 107)` | Fuchsia `oklch(0.63 0.244 355)` | 11.1 | Large text only, 3.8 |
| Storm grey `oklch(0.77 0.016 248)` | Deep navy `oklch(0.20 0.048 252)` | Cherry `oklch(0.48 0.174 25)` | 8.7 | Large text only, 3.4; near-white passes |

"Large text only" means the button's fill must go darker or lighter before it carries a 16px label.

## Named looks

Shorthand when Ahmed names a style. A look sets pictures, colour and ornament; the page still follows one direction above.

| Name | What it means | Closest direction |
|---|---|---|
| Neo-Swiss | strict grid, grotesque type, black and white photo, one hot colour, some grain | Brutalist Swiss |
| Japanese Swiss | the same grid, one big simple shape, much empty space | Brutalist Swiss |
| Editorial brutalism | photo breaking out of blocks, repeated or inverted crops, oversized words | Brutalist Swiss |
| Botanical | old plant-book plates, drawn parts with labels, classic serif | Editorial minimal |
| Ethereal | dark or misty photo, soft light, blur, small light text | Soft premium |
| Space age | deep blue or black, wide heavy type, mission-label details | Awwwards scroll |

Real textures give depth where a flat gradient looks digital: paper, felt, fluted glass, contour lines, halftone, blurred photo, one-hue landscape. One per site, tied to the client's trade, tested for contrast (`interactive-motion` §5).

The footer can be a picture moment: one wide scene whose sky is the page's own background colour, so it has no edge, with the links above it.

## Sources

Shortened on 2026-12-24 from the taste-skill package: `soft-skill`, `minimalist-skill`, `brutalist-skill`, `gpt-tasteskill`. Full originals in the `ahmedbadway/Ahmed-SR` repo at commit `aab0d19`. Left out: fixed cream palettes, font lists, stock photo links, the fake "Python random" step.

Colour sets, named looks, textures and the footer idea: TikTok @charles.unemployed, reviewed 2026-12-24. Colours sampled from his video frames, so close to his, not exact; contrast measured by us.
