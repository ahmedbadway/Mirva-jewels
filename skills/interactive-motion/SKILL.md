---
name: interactive-motion
description: Ahmed's method for custom motion and interactive scenes (camera moves, flips, lifts, floating cards, video backgrounds). Use before designing or building any animation beyond simple hover and fade, and whenever a page plays video behind content.
---

# Interactive motion

Learned building Ahmed-SR (the rooftop scene, the About flip, the tea page, the Work page with floating sites). It sits under CLAUDE.md and LOCAL-CLAUDE.md, and next to Emil (which says *whether* and *how fast*; this says *how to build and ship it*).

## 1. Decide before code

1. **Mockup first** for a new page, a new interaction or a redesign: a small standalone HTML mockup with the real images, recorded as two short videos (desktop 1440x900, phone 390x844). Ahmed judges motion from video, not from screenshots or words.
2. Give **2 to 4 options** when the idea is open, each with its video, and recommend one. Each object or page gets its own move (one flips, one lifts, one dives), so they never feel like the same trick twice.
3. Ahmed picks. Write the decision and its date in `LOCAL-CLAUDE.md` (what he chose and what he turned down), so nobody asks again.
4. Then build it on one branch per page. Small fixes and already-decided work go straight to code.

Record videos with Playwright (`page.video` or a CDP screencast). Headless software rendering stutters on heavy frames: trim stalls before showing, and say that the stutter is the recorder, not the site, only after checking the real build feels smooth.

## 2. Build

- **No motion library by default for choreography.** A scene, camera move, flip or lift is CSS + Web Animations API (`el.animate`) on `transform`, `opacity` and `filter` only, so the compositor runs it. Use Motion or GSAP only where CLAUDE.md allows and the brief needs it.
- **One clock per sequence.** Put the whole timeline in one table of `[start, end]` ms segments, the same numbers as the approved mockup. Drive every part from that clock, so a tap can skip to the end and Close/Escape/Back can play it backwards from wherever it is. A WAAPI timer works as the clock: `el.animate(null, { duration })`. A physics or floating loop uses one `requestAnimationFrame` loop for everything, not one per element.
- **Clamp time.** A frame's timestamp can come before `performance.now()` at the call: clamp elapsed time to `>= 0` (a negative volume throws and leaves audio silent).
- **Geometry in data, in percent.** Positions of objects in a picture live in one file (`src/data/*Geometry.js`) as % of the image, never scattered px. Portrait and landscape can have their own layouts there.
- **Native `<dialog>`** for every panel opened by an object: free focus trap, Escape and an inert page. Focus goes to the close button on open (`autoFocus`) and back to the trigger on close.
- **Routes:** each panel has a hash route. A deep link opens it with a fade and no travel. Browser Back plays the exit.
- **Load late, start at once.** A heavy panel is its own chunk (`import()`), loaded on hover or focus of its trigger, or a few seconds after load, so the first tap starts with no wait.
- Mirror direction-dependent motion in RTL (multiply `x` by -1). Pictures that must face a way (a handle, a gaze) are flipped in the image, not in CSS.

## 3. Reduced motion and transparency

Follow CLAUDE.md's "reduce, never remove". Per feature, write down what each part does under `reduce`, for example: the flip and pan become a fade; floating cards stand still and the row snaps; a background video rests on its first frame; glow and twinkle keep breathing; hints and labels still show. Put this list in `LOCAL-CLAUDE.md`.

`prefers-reduced-transparency: reduce` turns glass (blur + see-through) into a solid fill. Put that media block **after** the rules it overrides, or it never applies.

## 4. Video behind content

- Muted, `playsinline`, `loop`, no audio track, H.264, `faststart`, under about 1 MB, with a `.webp` poster of its first frame:

```bash
ffmpeg -i source.mp4 -an -vf "scale=640:-2:flags=lanczos,format=yuv420p" \
  -c:v libx264 -profile:v high -level:v 4.0 -preset veryslow -refs 4 \
  -crf 32 -g 48 -movflags +faststart public/video/<name>.mp4
ffmpeg -i public/video/<name>.mp4 -frames:v 1 -c:v libwebp -quality 70 public/video/<name>.webp
```

  Behind blur and dim, a small soft file looks the same as the original. Use the source's width when it is under 640px.
- Only the video in view plays. Nothing loads until the page or its trigger is near. Reduced motion and `navigator.connection.saveData` get the poster only.
- **WCAG 2.2.2:** anything that moves by itself for more than 5 seconds (a looping video, floating cards) needs a pause control, or a stated decision not to have one. Ask Ahmed once with a recommendation, and record his answer.

## 5. Text over pictures and video

`contrast.py` checks two colours. Over a picture, measure the text against the real pixels behind it: screenshot each text box with the text hidden, take the brightest pixel behind it (the darkest for dark text), and check that against the text colour. Do it at 375, 768, 1024 and 1440px, in both languages, and for every background a page can show (each site, each video frame range). Fix with a shade or scrim token, not by changing the brand colour. Record the worst ratio in `LOCAL-CLAUDE.md` and say which tokens must not get lighter.

## 6. Generated images and sound

- When an object changes state across pictures (empty glass, then tea, then sugar), make each picture an **edit of the previous one**, so the object never shifts between states. Cut them on the same canvas, at the same position.
- Never ship a generator URL: export, convert to WebP with a script in `scripts/`, and commit the outputs, with the recipe in `scripts/README.md`.
- Check licences. Stock music or sound licensed "for video" is not licensed for a website. Code that plays optional sounds should play them only if the files exist.

## 7. Test it

- Wait for a state, never a timeout: give each panel a `data-phase` (for example `in`) and wait for it, and for the moving element's final opacity or position.
- Elements that keep floating are never "stable" for Playwright: click them with `{ force: true }` after the ready state.
- Cover, per feature: open by tap, by keyboard and by deep link; close by X, Escape and Back with focus returned; `page.emulateMedia({ reducedMotion: 'reduce' })`; both languages; a phone project (Pixel 5).
- Lighthouse mobile on the home page and on the heaviest animated page (see pre-delivery-check).
