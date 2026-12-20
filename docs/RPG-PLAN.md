# RPG redesign: plan

Turn the portfolio into a pixel-art **character screen**: Florian's avatar in the middle, panels
that open to the left and right with his stats, quest log, inventory, companion and side quests.
Written 2026-12-20 on branch `rpg-redesign`. `docs/PLAN.md` and `CLAUDE.md` still apply
unless this file says otherwise.

> **Status:** ready to build (all §9 questions answered 2026-12-20).

---

## 1. Ground rules for the build run

- Work on branch **`rpg-redesign`**. Commit after every phase. Push the branch, **never `main`**
  (main = live, the nightly rebuild picks it up). Florian merges.
- Don't stop to ask. If something isn't covered here, pick the most sensible option, write it
  down in `docs/RPG-DECISIONS.md`, and carry on.
- **Never invent copy.** Only text from `src/content/`, `src/i18n/ui.ts`, this plan, or §9's
  answers. Missing text → a clearly marked `TODO(copy)` placeholder, listed in the final summary.
- Every phase ends with `npm run format:check && npm run check && npm test && npm run build`
  passing, plus a screenshot check (§7).
- Both languages (nl default, en), light and dark, mobile-first (360px), `prefers-reduced-motion`.
- Still never publish how athena is secured.

## 2. Concept

One screen, like an RPG character sheet / inventory menu.

```
┌──────────────────────────────────────────────────────────────────┐
│ FLORIAN VANDENABEELE   Lv 5 Full-stack Developer    [NL] [☾]     │
│ XP ███████████░░░░ next level in 4 months                        │
├───────────┬──────────────────────────────────┬───────────────────┤
│ ◂ STATS   │                                  │      INVENTORY ▸  │
│ ◂ QUESTS  │        (pixel scene: avatar,     │      COMPANION ▸  │
│ ◂ TROPHIES│         companion, desk with     │    SIDE QUESTS ▸  │
│           │         server rack + bookshelf) │          GUILD ▸  │
├───────────┴──────────────────────────────────┴───────────────────┤
│  "Hi, I'm Florian." … [Hire me for a website] [Download CV]      │
└──────────────────────────────────────────────────────────────────┘
```

A first-visit **quest** explains the screen and points recruiters to the CV (§4a).

Opening a left tab slides a panel in from the left over that side of the scene (same for the
right). The avatar stays visible. One panel per side open at a time; Esc / the close button closes it.

### Tab → content mapping

| Tab (en / nl)                            | Content                                                                                                         | Source                                        |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Character** (header)                   | Name, class = job title, **Level** = full years since first job, **XP bar** = progress to next work anniversary | `site.ts`, experience collection (build time) |
| **Stats / Stats**                        | Skill groups as stat bars (see §9 Q-stats)                                                                      | `skillGroups` + experience `skills`           |
| **Quest log / Questlog**                 | Experience as quests: active quest = current job, completed quests below; highlights = objectives (✓)           | experience collection                         |
| **Trophies / Trofeeën**                  | Projects as achievements / loot cards                                                                           | projects collection                           |
| **Inventory / Inventaris**               | AI tooling + tools as item slots (grid of icons with tooltips)                                                  | AI section + skillGroups "AI"/"Other"         |
| **Companion / Gezel**                    | The pet: portrait, name, species, stats/traits                                                                  | §9 answers                                    |
| **Side quests / Zijmissies**             | Hobbies: reading, gaming, home server (+ more from §9)                                                          | `about` + §9                                  |
| **Recruit me / Werf me aan** (was Guild) | Freelance offer + contact (email, GitHub, LinkedIn, CV) = "Recruit me"                                          | freelance + contact sections                  |
| About text                               | Dialogue box under the scene (typewriter effect is off with reduced motion)                                     | `about.paragraphs`                            |

## 3. Technology

- **Astro 7 stays.** No game engine. The scene is HTML + CSS + PNG sprites, scaled with
  `image-rendering: pixelated` at whole-number factors (2×/3×/4×) so pixels stay crisp.
- **Progressive enhancement:** without JS every panel is a normal `<section id="…">` in the
  document (tabs are `#anchor` links), so search engines, screen readers and "view source" get
  the full CV. JS turns them into sliding panels.
- **One small client script** (TypeScript, bundled by Astro to `/_astro/*.js`, loaded as an
  external module; no inline scripts). It handles opening and closing panels, keyboard input,
  syncing with `location.hash`, and the dialogue typewriter. Target < 5 KB gzipped.
  - Update `CLAUDE.md` + the CI "no client JS" check: allow `dist/theme.js` + the one
    `dist/_astro/*.js` bundle; still fail on inline scripts. CSP stays `script-src 'self'`.
- **Sprites as code:** `design/sprites/*.txt` hold the pixel art as character grids + a palette
  (one char per pixel, `.` = transparent). `design/sprites/render.mjs` (Node, only `node:zlib`,
  no deps) turns them into PNG under `src/assets/sprites/`, plus an `npm run sprites` script.
  Downloaded art (§6) lives next to them as plain PNG with its licence file.
- **Fonts:** headings/UI in a pixel font, **Pixelify Sans** (OFL, `@fontsource/pixelify-sans`,
  self-hosted). Body text stays **Inter**, because long text in a pixel font is hard to read. Fraunces
  goes away unless something still needs it.
- **Palette stays** (cream / sage / copper / espresso), and it already reads as parchment, leather and
  brass. Sprites use a small extended palette built around those four (+ skin, hair, olive shirt,
  wood, a server-LED green). Light theme = daytime room; dark theme = night, desk lamp + monitor
  glow. Contrast rules from `CLAUDE.md` still hold for all text.

## 4. Interaction

- Tabs are `<a href="#stats">` styled as RPG menu items with a ▸ cursor on hover/focus.
- JS: click/Enter opens the panel (slide 200 ms, none with reduced motion), focus moves into it,
  Esc or ✕ closes and returns focus to the tab. `hashchange` + back button work; a URL with
  `#quests` opens straight to that panel.
- Keyboard: ←/→ switch side, ↑/↓ move between tabs (roving tabindex in each tab list).
- Avatar: 2–4-frame idle animation (CSS `steps()` on a sprite sheet), companion has its own idle.
  Hovering/focusing a tab can make the avatar glance that way (nice to have).
- Mobile (< 48rem): scene on top, tabs become a 2-column button grid below it; a panel opens as a
  full-screen sheet with a back button.
- Easter egg (nice to have, last): typing `xyzzy` or the Konami code makes the companion do something.
- No sound.

### 4a. The first quest (onboarding)

Someone landing on a game screen should know within seconds what it is and where the CV is. So a
**quest giver** greets them: the avatar "speaks" in an RPG dialogue box with choices. Florian asked
for this on 2026-12-20. The copy below is the approved draft (informal "je" in Dutch); tweaks are fine,
but nothing new about Florian.

**Dialogue box** (bottom of the scene, little ▼ blink; avatar portrait on the left):

|          | en                                                                                                                                                         | nl                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title    | ❗ New quest: _Recruit the developer_                                                                                                                      | ❗ Nieuwe quest: _Rekruteer de developer_                                                                                                                   |
| Line     | Hi, I'm Florian, a full-stack developer. This is my character screen: open the tabs left and right to see my stats, quests and loot. What brings you here? | Hoi, ik ben Florian, full-stack developer. Dit is mijn character screen: open de tabs links en rechts voor mijn stats, quests en loot. Wat brengt jou hier? |
| Choice 1 | 📜 I'm a recruiter → _Grab the CV scroll_ (downloads the PDF) + opens Quest log                                                                            | 📜 Ik ben recruiter → _Pak de CV-rol_ (downloadt de PDF) + opent Questlog                                                                                   |
| Choice 2 | 🔨 I need a website → opens Guild (freelance + contact)                                                                                                    | 🔨 Ik zoek een website → opent Gilde (freelance + contact)                                                                                                  |
| Choice 3 | 🗺️ Just exploring → closes the box, starts the quest tracker                                                                                               | 🗺️ Gewoon rondkijken → sluit het venster, start de questtracker                                                                                             |

**Quest tracker** (small panel in a top corner, collapsible, like an MMO objective list).
Objectives tick off as the visitor opens panels:

- ☐ Check my stats / Bekijk mijn stats
- ☐ Read the quest log / Lees het questlog
- ☐ Meet my companion / Ontmoet mijn gezel
- ☐ Find the guild / Vind het gilde

When all four are ticked, a "**Quest complete!** +500 XP" toast pops up with a reward: _Reward: a developer
who builds your next project_ / _Beloning: een developer die je volgende project bouwt_, plus two
buttons, **Get in touch** (mailto) and **Download CV**. One subtle sparkle, no confetti spam;
nothing moves with reduced motion.

**Rules so it's fun, not annoying:**

- It's not a modal: the page behind it stays usable. Esc or ✕ closes it. Focus doesn't get
  trapped, and the box gets focus only when the visitor tabs into it.
- Shown on the first visit only. `localStorage` remembers "dismissed" and the ticked objectives;
  a small "❗ Quest" button in the header reopens it. This is the only stored state: no cookies,
  no tracking.
- On phones it docks at the bottom as a sheet (max ~40% of the screen height).
- **Download CV** and **Get in touch** also stay permanently visible in the header (and in Guild),
  so nobody depends on the quest to find them.
- Without JS: the dialogue box is static under the scene with the three choices as normal links
  (CV, `#quests`, `#guild`); the tracker is hidden.

## 5. Phases

### Phase 0: Setup

- Branch, this plan, `docs/RPG-DECISIONS.md`, sprite pipeline (`render.mjs` + tests for the PNG
  encoder and grid parser), Pixelify Sans installed.
- ✅ `npm run sprites` renders a test sprite; all checks pass.

### Phase 1: Layout skeleton (no JS)

- New components under `src/components/rpg/`: `CharacterScreen`, `TabList`, `Panel`, `Scene`,
  `StatBar`, `QuestCard`, `ItemSlot`, `DialogueBox`, `QuestTracker`. `Home.astro` renders the character screen;
  old section components get deleted once their content has moved (no dead code).
- Panels as anchored sections, pixel-frame styling (9-slice border via CSS `border-image` on a
  small frame sprite), header with level/XP computed at build (`src/lib/level.ts` + tests).
- ✅ Whole CV readable with JS off; nl + en; 360px works; checks pass.

### Phase 2: Content mapping

- Fill every panel from the collections per §2. Stat values per §9 Q-stats (`src/lib/stats.ts`
  - tests if computed). Add the companion and side-quest content to `ui.ts` (both languages).
- ✅ No hard-coded copy in components; schema/type errors for missing translations; tests pass.

### Phase 3: Art

- Draw with the sprite pipeline: avatar placeholder (until the real one exists, see §6), companion,
  room scene (desk, monitor, server rack with blinking LEDs, bookshelf, controller), UI frame,
  tab icons (sword/scroll/trophy/bag/paw/map/banner), stat icons, item icons for the inventory.
- Integrate the downloaded/generated assets from §6 as soon as they exist in `design/sprites/incoming/`.
- New favicon (pixel "F" or avatar head) and OG image in the pixel style (`design/` render script).
- ✅ All art crisp at 1×/2× DPR, no blurry scaling; licences recorded in `design/sprites/CREDITS.md`
  and a credits line in the footer if any licence requires it.

### Phase 4: Interaction

- The client script per §4 + the first quest per §4a (dialogue choices, tracker, completion toast,
  localStorage); update CI + `CLAUDE.md` for the script rule.
- ✅ Keyboard-only walkthrough works; hash links work; reduced motion = no slide/typewriter/idle;
  JS off still shows everything; the first quest shows once, reopens from the header, ticks
  objectives, and never blocks the page.

### Phase 5: Polish & verification

- Dark "night" theme, focus styles in pixel style, 404 page in style ("You wandered off the map").
- Lighthouse + axe in the `zenika/alpine-chrome:with-node` container (see PLAN.md): accessibility
  100, performance ≥ 95, no axe violations.
- Update `README.md`, `CLAUDE.md`, `docs/PLAN.md` (new phase "RPG redesign").
- Run the production image: `docker compose -f compose.dev.yaml up -d --build web` → :8091.
- ✅ Final summary: what's done, placeholders, `TODO(copy)`, decisions taken, assets still wanted.

## 6. Art: who does what

Claude draws almost everything as code (§3). The only thing that's hard to draw by hand is a
**recognisable avatar of Florian**, so there are two routes (Florian picks in §9):

- **A: Claude draws the chibi avatar** from `src/assets/profile-picture.jpg`: dark brown hair
  slicked back, short full beard + moustache, olive-green polo. 32×48 px, big head, RPG style.
  Fully custom, matches the rest of the art. Recommended.
- **B: LPC character generator** (free, CC-BY-SA 3.0 / GPL 3.0, attribution required):
  1. Open https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/
  2. Body: male, light skin. Hair: a short slicked-back style, dark brown. Facial hair: full
     beard, dark brown. Torso: a shirt, olive/green. Legs: dark trousers. Shoes: brown.
  3. Export the spritesheet PNG **and** the credits/attribution file.
  4. Drop both in `~/dev/florianvdab.com/design/sprites/incoming/`.
     Downside: the generic LPC look, 64×64 sprites that clash a bit with the hand-drawn scene.

Companion: Claude draws it. **A photo of the pet** in `design/sprites/incoming/pet.jpg` makes it
look like the real one (colours, markings). Optional.

Nothing else needs downloading: the font comes from npm, icons and UI frames are drawn.

### Phase 6: Seasons (requested 2026-12-20, after the panel clean-up)

- **6a, weather by season** _(done 2026-12-20)_: the window shows the season, decided at build time
  (the nightly rebuild keeps it current): snow in winter, blossom and rain showers in spring, sun in
  summer, falling leaves and rain in autumn. Night keeps the moon and stars. Reduced motion = still.
- **6b, seasonal rooms** (later, more work): room decorations per season (e.g. a small tree and
  lights in December, flowers in spring, a fan in summer, a pumpkin in autumn). Ask Florian which
  ones before drawing.

### Phase 7: game or classic (feedback round, 2026-12-20)

1. **Fix first** _(done 2026-12-20)_: pixel icons instead of emoji (they showed as empty boxes
   without an emoji font); dialogues hang under the room instead of covering it; the side menus
   hug the room and line up with its top.
2. **Game or classic** _(done 2026-12-20)_: the first visit gets one short welcome (what this site
   is) with two buttons: **Play** or **Classic site**. The classic site is the original portfolio
   (pre-RPG design, `src/components/classic/`) at `/nl/cv/` and `/en/cv/`; its header links back
   to game mode. The choice is remembered (`public/theme.js`). **Level and XP are gone** (Florian:
   they add little, visitors check the resume anyway).
3. **The room as the menu** _(done 2026-12-20)_: bookshelf → Trophies, monitor → Quest log,
   controller → Side quests, desk drawers → Inventory, server rack → Recruit me; Nala still plays.
   The side menus stay for keyboard and screen readers. Number keys 1–7 open the panels.
4. **Seasonal rooms** (= 6b) _(done 2026-12-20)_: December = tree, fairy lights on the window,
   Santa hats on Florian and Nala; 15–31 October = jack-o'-lantern and a bat at the window;
   spring = blossoms on the plant; summer = a floor fan and a sunbeam. One-day extras (birthdays,
   New Year) still need dates from Florian.
5. **Guild → Recruit me** (Florian, 2026-12-20): nl "Werf me aan"; anchor `#recruit`.
6. **Font:** Pixelify Sans read badly (Florian, 2026-12-20); game mode uses Inter bold.

## 7. Self-check

After each phase with visual changes: build, `astro preview`, and take screenshots in the
throwaway Chromium container (desktop 1440×900 + 360×780, nl + en, light + dark, a panel
open on each side). Look at them, fix what's off. Screenshots go to the session scratchpad,
not the repo.

## 8. Out of scope

Walking around a map, sound, a game engine, a CMS, analytics, any backend.

## 9. Decisions (answered 2026-12-20)

- **Q-stats → computed** (2026-12-20): a skill's value = months of experience with it, summed over
  the experience entries whose `skills` list it (overlapping jobs not double-counted). Bars scale
  to the highest value; label shows years/months. Skills in `skillGroups` with no experience entry
  show "self-taught" / "zelf geleerd" instead of a bar (no invented number).
- **Q-pet → Nala** (2026-12-20): female **Keeshond**, 2 years old (born ~2024; show "2 years",
  don't compute a birthday that wasn't given). Loves defending the house, barking, playing and
  being cuddled. Companion card = those four as stats, playful values are fine (they're game
  flavour, not facts): e.g. **Guard duty**, **Bark volume**, **Playfulness**, **Cuddle need**, with
  the last one maxed out. nl: Wachtdienst, Blafvolume, Speelsheid, Knuffelnood.
  Sprite: Keeshond look = thick wolf-grey/silver coat with black tips, cream legs and belly, black
  "spectacles" lines around the eyes, small pointy ears with dark tips, fox-like muzzle, a
  plumed tail curled over the back, ruff/mane around the neck. Idle = tail wag + blink;
  easter egg = she barks ("WOOF!" speech bubble) and runs a lap.
- **Q-hobbies → answered** (2026-12-20). Side quests panel:
  - **Gaming**: Counter-Strike, space games, Diablo-likes such as Path of Exile, shooters, story
    games such as Dispatch. Names as text only: **no game logos, characters or art** in sprites
    (draw generic icons: crosshair, planet/rocket, sword + loot, a speech bubble).
  - **Reading** (no genres given: keep it as the current hobby text).
  - **Home server**: tinkering, "it serves this site" (what it runs is fine, never how it's secured).
  - **Sports**: an _unstarted_ side quest, shown greyed out with an empty progress bar:
    en "Get into sports, status: not started", nl "Begin met sporten, status: nog niet gestart".
    Florian's own joke, keep it.
  - No "currently playing" line.
- **Q-avatar → A**, Claude draws it (2026-12-20).
- **Q-classic → no toggle** (2026-12-20): the no-JS fallback (real anchored sections) is enough.
- **Q-class → "Full-stack Developer"** (2026-12-20), the real job title.
