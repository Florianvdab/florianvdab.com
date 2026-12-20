# florianvdab.com

Personal portfolio site for Florian Vandenabeele, styled as a pixel-art RPG character screen. Static Astro site, served by nginx in Docker
on the home server `athena`, public via the host's Cloudflare Tunnel.
The full roadmap and phase status live in [`docs/PLAN.md`](docs/PLAN.md); the RPG redesign in
[`docs/RPG-PLAN.md`](docs/RPG-PLAN.md) + [`docs/RPG-DECISIONS.md`](docs/RPG-DECISIONS.md); open ideas in
[`docs/RPG-IDEAS.md`](docs/RPG-IDEAS.md). Read them before starting work.

## Stack

- Astro 7 (static output), TypeScript strict, content collections with Zod schemas.
- Plain CSS: tokens + reset in `src/styles/global.css`, scoped `<style>` in components. No Tailwind.
- Fonts self-hosted via Fontsource: Inter Variable everywhere in game mode (bold for headings, menus,
  buttons; a pixel font was tried and read badly), Fraunces Variable headings on the classic site.
  No external requests.
- Pixel art as code: `design/sprites/*.txt` → `npm run sprites` → `src/assets/sprites/*.png` (+ favicons). Draw at 1×;
  the scene scales by whole numbers via `--px` (2/3/4 px). No downloaded art; licences go in `design/sprites/CREDITS.md`.
- Node 24 (`.nvmrc`), managed with fnm on athena.

## Commands

```
npm ci                 install
npm run dev            dev server on :4321 (for agents: `npx astro dev --background`, then `astro dev stop|status|logs`)
npm run build          static build to dist/
npm run check          astro check (types + templates)
npm test               vitest run (src/**/*.test.ts)
npm run format         prettier --write (format:check in CI)
SCENE_DATE=2026-10-20 npm run build   build as if it were that date (season weather, room decorations)
docker compose -f compose.dev.yaml up -d --build web          production image on :8091
docker compose -f compose.dev.yaml --profile dev up -d dev     hot-reload dev server on :4321
                       (athena's gitignored .env sets LAN_BIND=0.0.0.0 → http://192.168.55.10:8091 / :4321)
```

## Conventions

- **Bilingual: nl at `/nl/` (default), en at `/en/`.** `/` is a 302 in nginx on the browser's first
  Accept-Language (nl → nl, other → en, none → nl); `src/pages/index.astro` is only a dev fallback. Content lives in `src/content/` with `{ en, nl }` text fields
  (schemas in `src/content.config.ts`); interface text in `src/i18n/ui.ts` (both languages or it's a
  type error); language-neutral constants in `src/data/site.ts`. Every component takes a `locale` prop.
  Don't hard-code resume content or UI strings in components. Dutch is written in the informal "je" form.
- Never invent copy (project descriptions, highlights, bios). Use what Florian supplied or ask.
- **Never publish how the home server is secured** (firewall, tunnel setup, SSH, backups, fail2ban,
  which services are public, the password manager). What it runs is fine; how it's protected is not.
- **Client JS: two files, nothing inline.** `public/theme.js` (dark-mode toggle, game/classic choice; also sets `<html class="js">`
  before first paint; classic blocking `<script is:inline src>` in `<head>`) and one bundled module,
  `src/scripts/character-screen.ts` (panels, keyboard, welcome + first quest, typewriter, easter egg; Astro emits it
  to `/_astro/*.js`, keep it < 5 KB gzipped). Everything must still work without JS (panels are plain
  anchored sections). CI fails on any other `.js`, a second bundle, or an inline `<script>`. No inline
  `<style>`/`style=""` either: the CSP is `script-src 'self'; style-src 'self'` (hence
  `build.inlineStylesheets: 'never'`; dynamic widths are segmented bars computed at build time).
- Durations are computed at build time from `start`/`end`, never hard-coded.
- **Two views of the same content.** Game mode (`/nl/`, `/en/`) is the character screen; the classic
  site (`/nl/cv/`, `/en/cv/`) is the original portfolio in `src/components/classic/` (its own
  `Home.astro`). The first-visit welcome offers both; `public/theme.js` remembers the choice. Pixel
  styles in `global.css` are scoped to `<html class="game">` (`Base` prop `game`), so the classic site
  keeps its original look (Fraunces headings). Content changes show up in both.
- Components in `src/components/`; `Home.astro` is the whole game page for one locale and renders
  `rpg/CharacterScreen.astro` (docs/RPG-V2.md): `Hud` (character plate + tray), `Scene` (the room,
  filling the window on the game screen), the speech bubble `Chat`, `QuestTracker`, `Hotbar` (the
  menu), one `Panel` (window) per tab with its content in `rpg/panels/`, and `TitleScreen` (first
  visit). Tabs/windows are defined once in `rpg/tabs.ts`. Windows are anchored `<section>`s; the
  script only adds behaviour. Skill months, rarity and total experience (`lib/stats.ts`, `match`
  aliases in `skillGroups`) are computed at build time.
- **Two layouts:** the _game screen_ (≥ 48 rem wide and ≥ 34 rem tall: one viewport, no page scroll
  with JS) and _handheld_ (stacked, scrolls). The same media query appears in several components;
  `--px` (global.css) sizes the room by viewport.
- Shared classes live in `global.css`: `.container`, `.wide`, `.button`, `.chips`, `.frame`, `.pixel`,
  and the game UI kit under `html.game` (`.chrome`, `.btn`, `.btn.gold`, `.accent-*`, rarity and
  accent colour tokens).
- Semantic HTML, visible focus (copper outline), respect `prefers-reduced-motion`. Mobile-first, must work at 360px.

## Palette and contrast (WCAG AA)

Colours are semantic tokens (`--color-bg`, `--color-text`, `--color-accent`, `--color-on-accent`, `--color-chip`, …)
defined once with `light-dark()` in `global.css`; components never use the raw palette. Dark theme:
background `#26140B`, text cream, accent `#D4975F` (7:1). The table below is the light theme.

| Token        | Hex       | Use                                |
| ------------ | --------- | ---------------------------------- |
| `--cream`    | `#F7F1DE` | background                         |
| `--sage`     | `#B0BA99` | surfaces, chips, borders, timeline |
| `--copper`   | `#9D6638` | accent                             |
| `--espresso` | `#4E220F` | text, headings, links              |

Copper on cream (and cream on copper) is ~4.2:1: **only** for text ≥ 24px (or ≥ 19px bold),
bold ≥ 18px button labels, borders, icons, decoration. All normal text is espresso.

## Deployment (athena)

- Source checkout: `~/dev/florianvdab.com`. Running service: `~/stacks/website/compose.yaml`, which
  **builds from GitHub `main`** (no registry). Only pushed commits go live.
- Container listens on 8080; published as `127.0.0.1:8090`. Tunnel hostname `florianvdab.com` → `http://localhost:8090`.
- Deploy: `stacks update website` (a nightly cron does this too). Local image test: `compose.dev.yaml` on `127.0.0.1:8091`.
- Root isn't available to agents (sudo needs a password): write a script for Florian to run instead.
