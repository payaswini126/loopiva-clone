# Hooklet: a Loopiva clone (learn crochet in 7 days)

> **Educational clone.** Hooklet is my own re-build of the core idea behind **[Loopiva: Crochet for Beginners](https://tappa.fun/loopiva)** ([App Store](https://apps.apple.com/us/app/id6767830868)), an iPhone app by Bohdan Hlushko that teaches total beginners to crochet one guided step at a time. I found it on **[TrustMRR](https://trustmrr.com/)** (listing: [trustmrr.com/startup/loopiva-crochet-for-beginners](https://trustmrr.com/startup/loopiva-crochet-for-beginners)). Every lesson, diagram, pattern, fix, the "Hooklet" name and logo were written or drawn for this project. No Loopiva assets, screenshots, text or trademarks are used, and this project has no affiliation with Loopiva.

![Hooklet landing page](docs/screenshots/landing-desktop.png)

## Live demo

**https://loopiva-clone.vercel.app** (meant to be imported into Vercel from this repo; no sign-up, no keys, every visitor gets a seeded learner profile).

## What the original does

Loopiva is a mobile app for adults learning crochet from zero: a personalised onboarding, a first-week plan, step-by-step photo lessons across learning paths, a stitch library, a row counter, beginner patterns and an AI "Stitch Fix" that checks a photo of your work. It is a native SwiftUI app; Hooklet rebuilds the same core loop as a web app.

## What this clone does (end to end)

| Area | Working features |
| --- | --- |
| **Personal plan** (`/start`) | 4-step quiz (experience, first project, minutes a day, name + reminder). The server paces the 7 days into sessions for your minutes, skips Day 1 if you can already chain, and picks your first pattern. |
| **7-day course** (`/learn`, `/learn/:id`) | 7 lessons, 28 steps from yarn choice to a finished coaster. Every step has its own hand-built SVG diagram with the key loop highlighted, a tip, done/undo, and a celebration at the end of a day. |
| **Progress** | Streak (counts if you practised today or yesterday), XP, course ring, steps-per-day week strip, lessons done, daily reminder time. |
| **Stitch library** (`/stitches`) | 8 stitches with US/UK names and abbreviations (a View Transition flips them), a relative height chart, loops, turning chain, how-to and the classic mistake. |
| **Stitch Fix** (`/fix`) | Describe a problem in your own words ("my rows keep getting wider") and a keyword matcher on the server finds the cause, three fixes and the lesson to revisit. Or tap one of 10 common symptoms. *(The original uses AI on a photo; this clone uses a transparent rule-based matcher instead, so it needs no API key.)* |
| **Patterns** (`/patterns`, `/patterns/:slug`) | 16 beginner patterns written for this demo (home, wearables, gifts, amigurumi) with category/level pills, "under an hour", saved filter and search; detail page with yarn, hook, size, stitches used and numbered rows. |
| **Row counter** (`/counter`) | One counter per project with a big pressable button, keyboard shortcuts (Space / ↑ / ↓), a stitch counter that resets each row, notes, finish/reset/delete. Pattern projects show the exact row you are on and the next one, and the pattern page highlights it. |

## Screenshots

| Personal plan | Lesson step |
| --- | --- |
| ![Plan](docs/screenshots/plan.png) | ![Lesson step](docs/screenshots/lesson.png) |
| **Stitch Fix** | **Row counter on a pattern** |
| ![Stitch Fix](docs/screenshots/fix.png) | ![Row counter](docs/screenshots/counter.png) |
| **Patterns (amigurumi filter)** | **Learn dashboard** |
| ![Patterns](docs/screenshots/patterns.png) | ![Learn](docs/screenshots/learn.png) |

<img src="docs/screenshots/landing-mobile.png" alt="Hooklet landing page on a phone" width="300" />

## Tech stack

- **Client:** React 18 + TypeScript + Vite, React Router, [Motion](https://motion.dev) (word-by-word headline reveal, spring tilt tiles), [Lenis](https://lenis.dev) smooth scroll, View Transitions API, and a hand-written canvas hero: a googly-eyed yarn ball with a verlet-physics strand that follows your cursor (the hook), turns into chain stitches, can be dragged around and unravels as you scroll.
- **Server:** Node 24 + Express + Zod, Node's built-in `node:sqlite` stored in `/tmp` (no native modules). Course, stitches, fixes and patterns live in typed content files; progress, projects, saved patterns and Stitch Fix queries live in SQLite per visitor (`x-workspace` header).
- **Tests:** Vitest + Supertest: streak maths, the fix matcher, plan pacing, onboarding → lesson completion, pattern filters, saving and the row counter.
- **Design:** "Friendly startup + everything rounded + mobile app landing": lilac-cream background, bubblegum / mint / sunny colour blocks, chunky ink outlines with hard shadows, blob-shaped day nodes, sticker chips, a phone mockup, pill toggles, marquee and a frosted nav that shrinks on scroll. Respects `prefers-reduced-motion`. Motion effects are my own implementations of motion-primitives patterns (MIT); no 21st.dev components were copied.
- **SEO:** unique title/description, canonical, Open Graph + Twitter card with a 1200×630 image, JSON-LD (`WebSite` + `SoftwareApplication`), favicon set, real `robots.txt` and `sitemap.xml`, crawlable hero copy in the initial HTML.

## Run it locally

```bash
npm install
npm run dev        # API on :4631, web on :4691 (Vite proxies /api)
npm test           # server tests
npm run build      # builds the client into client/dist
```

Optional environment variables (see `.env.example`): `PORT`, `SQLITE_FILE` (defaults to `/tmp/hooklet.db`). Nothing is required.

## Deploy on Vercel

Import the repo with **Framework Preset: Other**, **Root Directory: `./`** and no overrides; `vercel.json` already sets `npm run build`, `outputDirectory: client/dist`, the `/api` function (`api/index.ts` re-exports the Express app) and SPA rewrites that keep `robots.txt` / `sitemap.xml` as real files. No environment variables are needed.

## Honest scope

Loopiva lists 222 patterns, 80 lessons across 8 learning paths and 12 languages. This clone covers the core beginner loop (one 7-day path, 16 patterns, English only) and replaces the AI photo check with a keyword matcher. Pattern and lesson text is original and meant for learning, not as a substitute for a designer's tested pattern.

## Credits

- Original product: [Loopiva: Crochet for Beginners](https://tappa.fun/loopiva), found via [TrustMRR](https://trustmrr.com/) ([listing](https://trustmrr.com/startup/loopiva-crochet-for-beginners)).
- Built by [Payaswini N](https://payaswini-portfolio-seven.vercel.app/) as a learning project. MIT licensed.
