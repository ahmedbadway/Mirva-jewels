---
name: pre-delivery-check
description: Ahmed's full review before a site goes to the client. Use when Ahmed says deliver, ready for client, final check, جهز للتسليم, راجع قبل التسليم, or asks if the site is ready.
---

# Pre-Delivery Check

Run every section in order. Fix every FAIL you can, then run the failed checks again.
Only say "جاهز للتسليم" when every automatic check is PASS. Never mark something PASS that you did not actually run.

Use the webapp-testing skill for browser checks. In cloud sessions launch Chrome with:
`p.chromium.launch(headless=True, executable_path=os.environ.get("CHROME_PATH"))`

Serve the production build for all browser checks: `npm run build` then `npx vite preview --port 4173` (use the Vite `base` path in URLs).

---

## 1. Build & code
- `npm ci` then `npm run build`: zero errors, zero warnings that matter
- `npm run lint`: zero errors and warnings
- `npm run typecheck` (TypeScript projects only)
- No `console.log`, `debugger`, commented-out blocks, or TODOs left in `src/`
- List unused files, components, CSS, and packages (in package.json but never imported). Ask Ahmed before deleting
- Bundle report from `dist/`: flag any JS file over 250 KB, any image over 300 KB, any video over 1 MB, any font not used
- Heavy panels and videos load late (own chunk, on hover/focus or when near), not on first paint

## 2. Every page, every combination (browser)
For each page × Arabic / English × light / dark × 375px / 768px / 1440px:
- Screenshot it and look at it
- Zero console errors and zero failed network requests
- No horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`)
- No broken images (every `img` has `naturalWidth > 0`, or shows the on-brand fallback)
- Text does not overflow its box; nothing overlaps; header and CTA visible

## 3. Links & buttons
- Click every nav link, button, and CTA: each one does something; no `href="#"` left
- Internal links open real pages (status 200 on the preview); a `404.html` exists for GitHub Pages
- WhatsApp links use `https://wa.me/<number>?text=<encoded message>` with the number from Config
- Phone links `tel:`, email links `mailto:`; external links open in a new tab with `rel="noopener"`
- Language switch and theme switch work on every page and remember the choice after reload

## 4. Content & SEO
- No Lorem ipsum, "John Doe", or leftover template text; no em-dashes in UI copy
- List every `[PLACEHOLDER]` still in the Config file
- `python3 skills/i18n-sync/scripts/i18n_check.py src/i18n --base en`: no missing or untranslated keys
- Every page has title, meta description, and `og:` tags in both languages; `og-image.jpg` exists; favicon shows
- `<html lang dir>` correct for each language

## 5. Images
- The image conversion ran (`img/` exists in the build with `.webp` files)
- Every image used in code has a row in `public/image/README.md`, and every README row is used
- Hero image loads eager; everything else lazy; every image has width/height or aspect-ratio
- `public/image/README.md` is not in `dist/`

## 6. Accessibility
- `python3 skills/a11y-enforcer/scripts/a11y_scan.py src --errors-only`: zero errors
- `contrast.py` on every text/background pair in light AND dark: all pass AA
- Text over a photo or video: measured against the real pixels behind it, at 375 / 768 / 1024 / 1440px, both languages (interactive-motion §5). Report the worst ratio
- `prefers-reduced-motion: reduce` (Playwright `emulateMedia`): nothing travels, nothing is hidden, videos rest on their poster
- `prefers-reduced-transparency: reduce`: glass turns solid
- Anything moving by itself for more than 5 s (video background, floating or looping elements) has a pause control, or Ahmed's recorded decision not to have one (WCAG 2.2.2)
- Dialogs: focus moves in on open, Escape and Back close, focus returns to the trigger
- Keyboard: Tab through the home page; focus is visible and reaches every control

## 7. Lighthouse (mobile)
```bash
CHROME_PATH="${CHROME_PATH:-/usr/bin/google-chrome}" npx -y lighthouse "http://localhost:4173<base>/" \
  --chrome-flags="--headless=new --no-sandbox" --form-factor=mobile \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=./lighthouse.json --quiet
```
- Targets: Performance ≥ 80, Accessibility ≥ 90, Best Practices ≥ 90, SEO ≥ 90
- Run on the home page and the heaviest page (for a hash-routed panel, use its `#/route` URL); delete `lighthouse.json` afterwards
- Report the four scores per page in the table
- If Lighthouse cannot run here, say so and mark it MANUAL

## 8. Contact form / EmailJS (only if the project uses it)
- Keys come from `import.meta.env.VITE_EMAILJS_*`, never hardcoded
- `.env` is in `.gitignore` and was never committed: `git log --all --oneline -- .env` is empty
- Form has validation, a loading state on submit, and clear success and error messages in both languages
- You cannot confirm an email actually arrives or that the keys belong to the client: mark both MANUAL

## 9. Deploy readiness
- Vite `base` matches the repo name, or `CNAME` exists for a custom domain
- `.github/workflows/deploy.yml`: two jobs (build, deploy), `fetch-depth: 0`, Node 22, runs the image conversion
- `dist/` contains no `CLAUDE.md`, `LOCAL-CLAUDE.md`, `skills/`, `.claude/`, `setup.sh`
- Do not deploy. Ask: "Deploy to [platform] now?"

---

## 10. Report (in Egyptian Arabic)

One table:

| # | Check | Result | Notes |
|---|---|---|---|
| 1 | Build & code | PASS / FAIL | ... |

Then:
- **What I fixed** (short list)
- **Still failing** (with the reason, if any)
- **Manual checks for Ahmed** (always include these):
  1. Open the live site on a real iPhone (Safari) and a real Android phone
  2. Send one real message through the form and one through WhatsApp, and confirm they arrive
  3. Confirm the EmailJS account is on the client's email, not Ahmed's
  4. If the client will upload images: he has a GitHub account and is added as a collaborator
  5. Domain and DNS, if the client has his own domain
