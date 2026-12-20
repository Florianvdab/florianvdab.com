# RPG redesign: decisions taken during the build

Things `docs/RPG-PLAN.md` left open, decided during the build run (2026-12-20) so it didn't have to
stop and ask. Each one is easy to revisit.

## Phase 0: setup

- **Sprite format.** A `design/sprites/<name>.txt` file has palette lines (`k #2b1a10`) on top, then
  one or more frames, each starting with a `---` line. Frames become one horizontal sprite sheet
  (`src/assets/sprites/<name>.png`). A shared `design/sprites/palette.txt` holds the common colours;
  a sprite can add or override entries. `.` is always transparent; lines starting with `#` are comments.
- **Sprite code layout.** The parser and PNG encoder live in `design/sprites/lib.mjs` (JSDoc-typed,
  only `node:zlib`, including its built-in `crc32`), the CLI in `design/sprites/render.mjs`. Tests in
  `design/sprites/lib.test.ts`; Vitest now also picks up `design/**/*.test.ts`.
- **Font package.** `@fontsource/pixelify-sans` (static weights) as the plan names it, not the
  variable package.

## Phase 1: layout skeleton

- **Level = full years since the earliest `start`** in the experience collection, internship
  included (Bel&Bo, 2021-02). XP bar = 12 segments, one per month towards the next anniversary.
  Computed at build time in `src/lib/level.ts`.
- **`<h1>` is the name in the header** (was "Hi, I'm Florian." in the hero); the greeting now opens the
  dialogue box under the scene, followed by the tagline and the about paragraphs.
- **Side panels from 64rem, not 48rem.** Between 48 and 64rem three columns leave too little room
  for a panel next to the avatar, so tablets get the phone layout (scene, 2-column menu, full-screen
  panel sheets). The scene is 160 × 104 art pixels at 2× (< 36rem), 3× (36–80rem) and 4× (≥ 80rem).
- **`<html class="js">` is set by `public/theme.js`**, which already runs blocking in `<head>`. That
  way the panel layout is right on first paint instead of jumping when the module script runs.
- **Bars are segmented `<span>`s**, not styled `<meter>`/`<progress>`: Chromium renders a styled meter
  inconsistently (fallback text overflowed the page) and widths can't be set inline (CSP). A visually
  hidden native `<meter>`/`<progress>` next to each bar carries the value for screen readers.
- **Stats panel = Backend, Frontend, Mobile, Data & Ops.** The AI and Other skill groups moved to the
  Inventory panel (the plan's "skillGroups AI/Other"), together with the five AI points as
  "equipped" items.
- **Without JS, "Just exploring" links to `#quests`** (the plan lists CV, `#quests`, `#guild` as the
  three no-JS targets; "I need a website" → `#guild`, "I'm a recruiter" → the CV).
- **New interface labels** (both languages, in `src/i18n/ui.ts` under `rpg`): Active quest / Completed
  quests / Objectives, Backpack, Back / Close, Species / Age / Loves on the companion card, the
  scene's alt text, and "Next level in". All UI wording, no new facts about Florian.
- **Nala's stats:** Guard duty 90, Bark volume 95, Playfulness 85, Cuddle need 100 (shown as MAX),
  in `src/data/site.ts`. Her card says "Keeshond (female)", "2 years", and what she loves, from §9.
- **Fraunces removed** (dependency and font import); headings, menus and buttons use Pixelify Sans.

## Phase 2: content mapping

- **Skill aliases.** A skill entry in `skillGroups` can be `{ name, match: [...] }` when the experience
  files call it something else: "Flutter (Dart)" = Flutter or Dart, "Android (Java & Kotlin)" =
  Android, "Elastic (ELK, APM)" = ELK. Everything else matches by its English name, case-insensitive.
  No alias invents experience: Vue is not matched to Nuxt, SQL is not matched to MySQL, and so on.
- **"Self-taught" is literal to the plan:** every skill no experience entry lists (e.g. Vue, React,
  TypeScript, Docker, Jenkins, Spring Security) shows the "self-taught" tag. If some of those were
  used at work, add them to that job's `skills` and the bar appears on the next build.
- **Order inside a stat group:** most months first; self-taught skills as tags under the bars.
  One bar scale for the whole panel (the top skill fills it). Months are counted like the job
  durations (start and end month both count).
- **Unused interface keys removed** (old nav, hero and section titles).
