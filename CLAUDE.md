# CLAUDE.md — Ahmed Badway

> Claude Code web: work on the session branch, then open a PR to `main`. Ahmed merges.
> Local Claude Code (terminal): `main` branch only. No new branches.

---

## 👤 Developer Profile
- **Name:** Ahmed Badway
- **Role:** Frontend Developer & Freelancer
- **Location:** Mansoura, Egypt
- **GitHub:** ahmedbadway
- **Portfolio:** https://ahmedbadway.github.io/Ahmed-SR/
- **Expertise:** React, Vite, Tailwind CSS, Motion Design, Logo Design, Framer Motion, GSAP
- **Languages:** Arabic (native) + English

---

## 🌍 Project Types
- **All types:** Clinic websites, portfolios, SaaS, e-commerce, dashboards, sales landing pages
- **Every site is bilingual:** Arabic + English with a language switch. Arabic is full RTL
- **Every site has light + dark mode** with a toggle
- **Clients are non-technical:** they change images and key values themselves, from GitHub on a phone, without touching code
- **Design philosophy:** No generic AI templates — premium, intentional, high-end work

---

## 🧭 Order of Authority
When instructions conflict, follow this order:
1. Ahmed's message in the current session
2. `LOCAL-CLAUDE.md` in the project (project-specific rules)
3. This file
4. Ahmed's own skills: `client-image-system`, `bilingual-rtl`
5. Design skills (taste, Emil, impeccable, and the direction skills)

The design skills are general and were not written for these projects. The overrides in **Skill Overrides** below always win over them.

---

## 🎨 Skills

All skills live in `skills/`. At the start of every session, `setup.sh` runs automatically (SessionStart hook in `.claude/settings.json`). Ahmed will NOT ask you to read the skills: read the "Always read" ones with the Read tool before working on the first task, every session, without being asked.

When a skill mentions `${CLAUDE_SKILL_DIR}`, it means that skill's own folder (e.g. `skills/a11y-enforcer`).

### Always read (every project)
| Skill | Path | Why |
|---|---|---|
| Client Image System | `skills/client-image-system/SKILL.md` | Image folder, naming, auto WebP, Arabic README |
| Bilingual + RTL | `skills/bilingual-rtl/SKILL.md` | Arabic + English, real RTL, fonts |
| Taste (main design language) | `skills/taste-skill/taste-skill/SKILL.md` | Anti-template design rules, pre-flight check |
| Full Output | `skills/taste-skill/output-skill/SKILL.md` | Complete code, no truncation |
| Emil Design Engineering | `skills/emil-design-eng/SKILL.md` | Animation decisions, easing, micro-interactions |

### Pick ONE design direction per project (only if it fits the brief)
| Direction | Path |
|---|---|
| Soft premium / expensive agency look | `skills/taste-skill/soft-skill/SKILL.md` |
| Clean editorial / minimal | `skills/taste-skill/minimalist-skill/SKILL.md` |
| Brutalist / Swiss / dark data | `skills/taste-skill/brutalist-skill/SKILL.md` |
| Awwwards / heavy GSAP scroll | `skills/taste-skill/gpt-tasteskill/SKILL.md` |

If none fits, use Taste alone. State the chosen direction in one line before coding.

### On demand
| Task | Path |
|---|---|
| Redesign an existing site | `skills/taste-skill/redesign-skill/SKILL.md` |
| Final polish / audit before delivery | `skills/impeccable/SKILL.md` |
| Ahmed says "جهز للتسليم" or "جاهز للتسليم", deliver, ready for client, or asks if the site is ready | `skills/pre-delivery-check/SKILL.md` (full 11-step review, including security + report) |
| Any motion beyond hover and fade: a scene, camera move, flip, lift, floating cards, video behind content | `skills/interactive-motion/SKILL.md` (mockup-first, one clock, reduced motion per feature, video, contrast over pictures, testing) |

### Checks & testing (run before saying done)
| Skill | Path | What to run |
|---|---|---|
| i18n Sync | `skills/i18n-sync/SKILL.md` | `python3 skills/i18n-sync/scripts/i18n_check.py src/i18n --base en` — no missing or untranslated keys between `ar` and `en`, no hardcoded strings. If the strings live in a JS file (`translations.js`), export each language to `en.json` / `ar.json` in a temp folder and point the script there. Expected noise: the language names, and Arabic singular/dual forms (`.one`, `.two`) that carry no `{count}` |
| A11y Enforcer | `skills/a11y-enforcer/SKILL.md` | `python3 skills/a11y-enforcer/scripts/a11y_scan.py src --errors-only`, then `contrast.py` on every text/background pair in BOTH light and dark. Text over a photo or video: measure against the real pixels behind it (see interactive-motion §5) |
| E2E suite (when the project has `tests/` + `playwright.config`) | — | Run it first: `PW_EXECUTABLE_PATH="${CHROME_PATH:-/usr/bin/google-chrome}" npx playwright test --project=chromium --project="Mobile Chrome"` (only if the config sets `executablePath` from `PW_EXECUTABLE_PATH`). Firefox and WebKit cannot be downloaded in cloud sessions: say they were not run. A preview server already on port 4173 is reused, so stop it or rebuild first, or the tests run an old `dist/`. Re-run only the failing tests while fixing |
| Webapp Testing | `skills/webapp-testing/SKILL.md` | Python Playwright with `scripts/with_server.py`: screenshot every page in the 4 combinations (ar/en × light/dark) at 375px and 1440px, and read console errors. In cloud sessions launch Chrome with `p.chromium.launch(headless=True, executable_path=os.environ.get("CHROME_PATH"))` (no browser download needed). If `import playwright` fails, wait for the background install (`/tmp/playwright-install.log`) or run `pip install playwright` |

### ⚖️ Skill Overrides (these win over every design skill)
- **Framework:** React + Vite. Ignore Next.js, Server Components, `'use client'`, and `next/font` advice. Plain HTML only when Ahmed asks
- **Images:** only the Client Image System. Never ship picsum, Unsplash, or image-generation URLs in code. Placeholders are real files in `public/image/`
- **Arabic:** the bilingual-rtl skill wins over every typography rule. Tracking, uppercase, italic, and font bans/lists in the design skills apply to Latin text only
- **Theme:** every site ships with light AND dark mode (Taste's dual-mode rule is ON). See Light + Dark Mode below
- **Eyebrows:** Taste's limit applies everywhere (max 1 small uppercase label per 3 sections), even when the Soft direction is chosen
- **Corner radius:** Soft's large radii (`rounded-[2rem]`, double-bezel) only when the Soft direction is chosen; otherwise impeccable's 12–16px cap
- **GSAP:** GSAP pinning/scrubbing only when the Awwwards direction is chosen or the brief needs scroll-telling. Never mix GSAP and Motion in the same component. Skip the mock "Python RNG" block; just choose with variety
- **New libraries:** the "ask first" rule below wins over any skill that says "install X"
- **Emil skill:** ignore its "Initial Response" line; it is for chat use
- **Reduced motion:** reduce, never remove (see Coding Rules). This wins over Taste's "collapse infinite loops to static": opacity-only loops (glow, twinkle) keep running; only movement stops

---

## 🌿 Git Rules
- **Claude Code web:** work on the branch the session gives you. When done, open a PR to `main` with a clear title and short summary. Never merge it yourself
- **Local Claude Code:** `main` only. Confirm you are on `main` before any work, never create branches
- Commit messages in English, descriptive, one logical change per commit
- Never force-push, never rewrite history on `main`

---

## 💻 Coding Rules
- **Mockup first for new pages, new interactions and redesigns:** a small HTML mockup with the real images, recorded as short desktop and phone videos, 2 to 4 options with one recommended. Ahmed picks, then code (see interactive-motion). Small fixes and anything already decided: straight to code, no wireframes
- **PascalCase** for components and JS files: `HeroSection.jsx`, `Navbar.jsx`
- **kebab-case** for image names: `hero-box.jpg` (see Client Image System)
- After every edit: flag unused or redundant code for deletion
- `.env` created and added to `.gitignore` before first commit
- CSS variables for every color (OKLCH preferred) — no hardcoding
- Meta title, description, and `og:` tags on every page, in both languages
- Loading state on any button that submits a form
- No UI text hardcoded in components — it lives in translation files (see bilingual-rtl)
- Respect `prefers-reduced-motion` on every animation, as **reduce, never remove**: under `reduce`, anything that travels (slides, zooms, parallax, tilt, scroll-telling, shooting stars, shaking) becomes still or a fade; anything that is only light (opacity fades, glow breathing, color changes, twinkle) stays, slower if needed. Never hide content, labels, hints or onboarding behind reduced motion: the visitor still gets the information, only without the movement. Many iPhone users have Reduce Motion on

---

## 🛠️ Tech Stack
- **Framework:** React + Vite (default). Plain HTML/CSS/JS only when Ahmed asks
- **Styling:** Tailwind CSS + Custom CSS (when needed)
- **Animation:** CSS + Web Animations API first (no library) for scene choreography; Motion (`motion/react`) / GSAP when the brief needs it
- **Smooth scroll:** Lenis (when the design needs it)
- **i18n:** `i18next` + `react-i18next`
- **Fonts:** a deliberate Arabic + Latin pair, self-hosted. Suggest a better pairing when you see one
- **Icons:** Phosphor Icons (preferred)

### Do NOT add any library without asking first
Allowed by default: `sharp` (dev, for images), `i18next`, `react-i18next`, and anything already in package.json.
Everything else: ask first. Never: Redux or global state libraries, styled-components/Emotion, MUI/Ant/Chakra, Axios (use fetch).

---

## ⚙️ Client Config — ALWAYS
- Everything the client may change (prices, WhatsApp number, delivery fees, social links, reviews list, default language) lives in **one file**: `src/data/Config.js` (React) or `config.js` (plain HTML)
- Every value has a comment in **Arabic and English**
- Values not provided yet are marked `[PLACEHOLDER]`
- The site behaves safely while a value is empty: empty WhatsApp number → order button says "not available yet"; empty social link → icon hidden

---

## 🌗 Light + Dark Mode — ALWAYS
- Every site ships both modes, designed from the start (not an inverted afterthought)
- Colors are semantic CSS variables (`--surface`, `--surface-2`, `--text`, `--text-muted`, `--accent`, `--border`) with OKLCH values for each mode under `[data-theme="dark"]`
- Tailwind: `darkMode: ["selector", '[data-theme="dark"]']` (v3) or `@custom-variant dark` (v4), mapped to the same variables
- First visit follows `prefers-color-scheme`; the visitor's choice is saved in `localStorage` (try/catch)
- Set `data-theme` with a tiny inline script in `<head>` before the page paints, so there is no white flash
- Toggle sits next to the language switch, with an accessible label in both languages; no generic sun/moon pill — make it fit the design
- Brand color stays recognizable in both modes; no pure `#000` or `#fff`; WCAG AA contrast in both
- Images: logo needs a version that works on both backgrounds (or a transparent mark that reads on both); hero overlays/scrims tuned per mode
- `<meta name="theme-color">` for both modes; `color-scheme: light dark` on `:root`
- Test 4 combinations before done: Arabic light, Arabic dark, English light, English dark

---

## 🤖 Claude Code Workflow
How Ahmed works: page by page. For each page, mockups and discussion first, then one branch and one PR for that page, delivery-ready. He merges himself. When he says "read" or "understand", only learn the code; do not suggest changes.

1. **Before starting (automatically, never wait to be asked):** if you do not see `[Ahmed's session setup]` in your context (the hook did not run), run `bash setup.sh` yourself first. Then read this file, then `LOCAL-CLAUDE.md` if it exists, then the "Always read" skills, then the chosen direction skill. If `setup.sh` printed setup problems, tell Ahmed first
2. **Project brief (`LOCAL-CLAUDE.md`):**
   - If it is missing or still the empty template and Ahmed's message does not give the basics, ask him in ONE short message for: client name, field, pages, main CTA, WhatsApp number. Everything else: choose sensible defaults and list them
   - When Ahmed gives client info in chat, write it into `LOCAL-CLAUDE.md` so the next session knows it
   - Fill `src/data/Config.js` from it (WhatsApp, social links, default language and theme), marking unknowns `[PLACEHOLDER]`
3. **State in one line:** the design read (page kind, audience, direction) before writing code
   - **Decisions are Ahmed's:** a design choice, or a trade-off such as no pause button on a moving background (WCAG 2.2.2), is asked once with a recommendation. Write his answer and the date in `LOCAL-CLAUDE.md` ("decided", "turned down"), and never ask it again
4. **Code generation:** complete, production-ready — no sketches
5. **After editing:** flag unused code, review bundle size
6. **Before saying done:**
   - run the verification commands
   - check Arabic and English, light and dark, at 375px / 768px / 1440px
   - run the checklists at the end of `client-image-system` and `bilingual-rtl`
   - run the three "Checks & testing" skills and fix what they find
   - final pass with `skills/impeccable/SKILL.md`
   - update `LOCAL-CLAUDE.md` so it describes the page as it now is (files, behaviour, reduced motion, worst contrast)
   - in the PR description: what changed, the checks with their numbers, and what was NOT tested (for example Safari, Firefox, a real iPhone)
7. **Deployment:** ask approval before any GitHub Pages or Vercel change

---

## 🚀 Deployment

### GitHub Pages (default) — via GitHub Actions
- Workflow: `.github/workflows/deploy.yml`, on push to `main` + `workflow_dispatch`
- **Two jobs:** `build` (build + `upload-pages-artifact`) and `deploy` (`deploy-pages`, `needs: build`). Never deploy in the same job as the upload — it races GitHub's artifact API
- `actions/checkout` with `fetch-depth: 0` (the image script uses commit times)
- `actions/setup-node` with Node 22 and npm cache, then `npm ci`, then `npm run build` (runs `prebuild` → image conversion)
- `concurrency: { group: pages, cancel-in-progress: false }`
- Publish only site files. Never publish `CLAUDE.md`, `LOCAL-CLAUDE.md`, `skills/`, `.claude/`, `setup.sh`, or `public/image/README.md`
- Vite `base` = `/RepoName/` unless the site has a custom domain (`CNAME`)
- Never create a `gh-pages` branch

### Other options
- **Vercel** / **Netlify** — when Ahmed asks

**Rule:** never trigger a deployment without explicit approval. Always ask: **"Deploy to [platform] now?"**

---

## 📧 EmailJS Integration
Only when Ahmed asks. Contact method varies per project (WhatsApp, EmailJS, form).

1. EmailJS account on the CLIENT's email — never Ahmed's
2. Template variables: `{{from_name}}`, `{{from_email}}`, `{{phone}}`, `{{message}}`, `{{to_name}}`
3. Keys in `.env`:
```
VITE_EMAILJS_SERVICE_ID=service_XXXXXXX
VITE_EMAILJS_TEMPLATE_ID=template_XXXXXXX
VITE_EMAILJS_PUBLIC_KEY=XXXXXXXXXXXXXXX
```
4. For GitHub Pages builds, pass them as repository Secrets in the workflow
5. After delivery, hand the client their EmailJS account

---

## 🔒 Security
- Every key goes in `.env`, never in code
- `VITE_` makes a value PUBLIC: Vite puts it in the browser JS. Use it only for values meant to be public (EmailJS public key, Supabase publishable/anon key)
- Real secrets (payment, AI, `service_role`) never get the `VITE_` prefix and are never used in `src/`: they live in a server function's environment. If the site has no server, stop and tell Ahmed
- Prices, payment status, discounts and permissions are decided on the server, never trusted from the browser
- `.env` in `.gitignore` before the first commit; never on GitHub
- Accidentally pushed key → rotate it immediately

---

## 🧪 Playwright E2E Testing
Use it when the project has it; ask before adding it.
```json
"test:e2e": "playwright test",
"test:e2e:ui": "playwright test --ui"
```
Minimum tests: every page loads with no console errors in both languages and both themes; no horizontal overflow at 375px in RTL and LTR; image slots render (real or fallback); forms show loading and success/error states.
Animated pages: wait for a state (`data-phase`, final opacity), never a fixed timeout; click elements that keep moving with `{ force: true }`; test deep links, Escape/Back with focus returned, and `emulateMedia({ reducedMotion: 'reduce' })`. Projects: Desktop Chrome + Pixel 5 at least.

---

## 📝 Communication Style
1. **Egyptian Arabic** for explanations and summaries. **English** for code and code comments (client-facing config comments are Arabic + English)
2. **Three-sentence summary** after each task: what was done, what changed, what to expect next
3. **Concise** — no long preambles
4. **Design advisor mode:** flag problems immediately, suggest the better alternative, be direct, recommend what's best for the website even if Ahmed said otherwise

---

## 🔧 Verification Commands
```bash
npm run build
npm run lint
npm run typecheck   # TypeScript projects only
npm run test:e2e    # when Playwright is set up
```

---

## 📂 Project Structure (When Creating New)
```
my-project/
├── CLAUDE.md
├── skills/                    ← uploaded by Ahmed, never deployed
├── setup.sh                   ← runs at every session start
├── .claude/settings.json      ← SessionStart hook that runs setup.sh
├── .env                       ← never on GitHub
├── .gitignore                 ← .env, public/img/
├── .github/workflows/deploy.yml
├── public/
│   ├── image/                 ← client images (originals) + README.md (Arabic)
│   └── video/
├── scripts/ConvertImages.mjs  ← copied from skills/client-image-system/scripts/
├── src/
│   ├── components/
│   ├── pages/
│   ├── data/Config.js         ← client-editable values
│   ├── i18n/ar.json, en.json  ← all UI text
│   ├── utils/Images.js        ← image path helper
│   ├── styles/
│   └── App.jsx
├── index.html
├── vite.config.js
└── package.json
```

---

## 🎯 Key Principles
1. **No templates** — every site is custom, intentional, high-end
2. **Motion-first** — motion is planned from the start, and every animation has a reason
3. **Responsive always** — 375px, 768px, 1440px, in both directions
4. **Performance** — WebP images, lazy loading, no bloat
5. **Production ready** — ships as-is
6. **Accessibility** — contrast, keyboard nav, semantic HTML, alt text in both languages
7. **Client-maintainable** — images and key values changeable from a phone
8. **Design authority** — catch design issues before they happen

---

## 🚫 Anti-Patterns (Never)
- Generic AI templates (three equal cards, centered hero by reflex, eyebrow on every section)
- Pure black `#000000`, gradient text on headings, neon glows
- Emojis in code or UI; em-dashes in UI copy
- Hardcoded colors, secrets, UI text, or client-editable values
- `left`/`right` for layout instead of logical properties
- picsum / Unsplash / generated-image URLs in shipped code
- Image paths that don't match the Arabic README
- Committing generated `public/img/` files
- Placeholder copy ("Lorem ipsum", "John Doe", "Acme")
- Disabled buttons without a clear visual state; missing alt text

---

**Last updated:** December 19, 2026
