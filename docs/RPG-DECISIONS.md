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

## Phase 3: art

- **Avatar route A**, 32×48, from the profile photo. Six frames: rest, bob, rest, blink, glance left,
  glance right. The dialogue portrait (24×24) is a crop of the head.
- **Nala** is 34×26, side view facing the avatar. Frames: rest, rest, tail wag, blink, run ×2
  (the run frames are for the easter egg).
- **Room layout** (art pixels): window and bookshelf left, rug + Florian in the middle, Nala beside
  him, desk with lamp, monitor (blinking cursor), keyboard, controller and mug on the right, server
  rack with blinking LEDs at the far right. Wall, skirting and floorboards are CSS gradients in
  art-pixel steps, not a sprite.
- **Night:** a `multiply` overlay whose colour is white in the light theme (no effect), plus lamp and
  monitor glow (`screen`) whose colours are black in the light theme. The window swaps sun/clouds
  for moon/stars. The monitor sits above the overlay so the screen stays lit.
- **Glance:** the avatar looks at a hovered or focused tab via CSS `:has()`, no JavaScript.
- **Inventory icons** are generic objects picked per tool (orb = Claude Code, gem = Gemini CLI, pie =
  oh-my-pi, compass = OpenRouter, potion = Ollama, sailboat = Odysseus, gears = multi-agent
  workflows, hourglass = Scrum, board = Kanban, ticket = Jira, book = Confluence, quill = Figma, rune
  = .NET/C#, bolt = OCPI). Item names stay visible under each slot (no hover-only tooltips).
- **Side quests:** gaming shows four genre icons (crosshair, planet, loot chest, speech bubble);
  sports uses a greyed dumbbell with an empty bar.
- **Favicon:** a pixel "F" (copper tile, cream letter, espresso shadow), rendered by the sprite
  pipeline to `favicon.ico` (32×32), `favicon.svg` (one rect per run, `crispEdges`) and the 180×180
  apple-touch icon. The old SVG sources in `design/` are gone.
- **OG image:** pixel frame, name in Pixelify Sans, the existing approved tagline, avatar + Nala on
  the rug. No level in the image, since it would go stale.
- **Ligatures off** site-wide: Pixelify Sans turns "fl" into a glyph that's hard to read.
- No downloaded art, so no credits line in the footer (`design/sprites/CREDITS.md` says so).

## Phase 4: interaction

- **One module, ~2.4 KB gzipped** (`src/scripts/character-screen.ts`), imported from
  `CharacterScreen.astro` so Astro bundles it to `/_astro/`. CI now allows `dist/theme.js` plus at most
  one `dist/_astro/*.js`, and fails on any `<script>` without `src` (JSON-LD excepted).
- **Hash and history:** opening a panel pushes `#id`; closing removes it (or falls back to the other
  open panel's id). Back/forward and typed hashes re-sync. A URL with `#quests` opens that panel.
  Opening a panel moves focus into it (`preventScroll`); closing returns focus to its tab.
- **Esc** closes the quest dialogue if focus is inside it, otherwise the panel that has focus, else the
  most recently opened one. A second click on an open tab closes it.
- **Roving tabindex:** each tab list has one tab stop (two in total). ↑/↓/Home/End inside a list,
  ←/→ jump to the same row in the other list, Space activates like Enter.
- **Phones and tablets (< 64rem):** only one sheet at a time (opening one closes the other side), the
  page behind doesn't scroll while a sheet is open.
- **Every in-page link to a panel** ("Hire me", tracker objectives, quest choices) opens the panel
  instead of jumping, so the whole page behaves the same way.
- **First quest:** the tracker appears after the dialogue is closed by any route (a choice, ✕ or
  Esc), and disappears once the quest is complete. Every choice dismisses the dialogue. "I'm a
  recruiter" keeps its default action (the CV download) and opens the quest log. The header's
  "❗ Quest" button reopens the dialogue and focuses it (a deliberate click, so moving focus is
  expected); on first load the dialogue never takes focus. The reward toast stays until closed.
  Stored state (`localStorage["rpg-quest"]`): dismissed, ticked objectives, completed, tracker
  collapsed. Nothing else.
- **Typewriter only on the quest line**, ~1.5 s whatever the length; a click or key finishes it; off
  with reduced motion. The real text stays in the DOM for screen readers (an `aria-hidden` copy is
  what types). The about text under the scene is CV content and shows at once.
- **Easter egg:** `xyzzy` or ↑↑↓↓←→←→BA. Nala barks ("WOOF!") and runs a lap. With reduced motion she
  only barks.
- **Risk accepted:** `theme.js` sets `html.js` before the module runs. If the module failed to load
  while `theme.js` did, panels would be hidden. Both are same-origin static files, so this is unlikely.

## Phase 5: polish and verification

- **Focus ring:** square 3px copper outline with a 2px gap in the page colour, so it reads on cream,
  sage, night and copper surfaces alike.
- **404:** framed "404" with the map icon and Nala, Dutch headline "Je bent van de kaart gewandeld."
  (translation of the plan's "You wandered off the map"), English below it, the old explanation
  text kept.
- **Audit fixes:** the language switch's accessible name now starts with its visible text ("EN:
  English version"); panel bodies get `tabindex="0"` when they become scrollable panels (axe
  `scrollable-region-focusable`).
- **Deep links:** loading `/en/#quests` opens the panel and resets the scroll to the top, instead of
  the browser jumping past the header to where the anchor used to be.
- **README screenshot** replaced with the character screen (Stats and Companion open).
- **Not done:** Lighthouse performance is 98, not 100: LCP ≈ 2.1–2.3 s on the simulated mobile
  connection and CLS ≈ 0.05 (the Pixelify Sans swap in the header). Both within the plan's ≥ 95.
- **Fonts are never inlined.** The production image (with its CSP) showed Vite inlining small font
  subsets as `data:` URIs, which `font-src 'self'` blocks. `astro.config.mjs` now keeps font files
  external; small sprites may still be inlined (`img-src` allows `data:`). Re-checked in the
  production image: no CSP errors, 32/32 walkthrough checks, Lighthouse mobile 98–99 / 100 / 100 / 100.

## Round 2: Florian's feedback (2026-12-20)

Florian asked for: no card under the scene ("needs to be part of the game"; the header carries the
key info), full-screen panels because the side panels were hard to read, no footer (or a small
pop-up), black hair on the avatar, and Nala black with a white chin and a little white on her paws.

- **About text = talking to Florian.** The avatar in the scene is a button ("Talk to Florian"); a
  speech-bubble hint bobs over his head until the first talk. The dialogue shows the greeting +
  tagline, then each about paragraph, one page at a time (Next ▼), and ends with "Hire me for a
  website" and "Download CV". Without JS all pages show as a static dialogue under the scene.
- **Nala is a button too** ("Pet Nala"): a click makes her bark and run a lap (the easter-egg
  animation; with reduced motion she only barks).
- **Panels are one full-screen overlay**, one panel at a time, with a tab bar on top (icons only on
  phones, names as tooltips and accessible names) and a Close button. ←/→ switch panels, Esc closes,
  focus returns to whatever opened it. Everything behind the overlay is `inert` and the page doesn't
  scroll. Panel content is a 78rem-wide column with larger text, laid out in two columns where it
  fits (stats groups, quests, trophies, AI items, side quests, companion, guild); the current job
  spans the full width with its objectives in two columns.
- **Bigger scene:** with the card gone the scene scales up to 5× (≥ 90rem wide and ≥ 46rem tall) and
  6× (≥ 110rem × 56rem). The character screen and header share a 96rem width.
- **On phones the quest tracker sits under the scene**, not on it: on top it covered Florian, so he
  couldn't be tapped.
- **Footer removed.** Astro's licence (MIT) asks for no visible credit; the © line and "Built with
  Astro · served from a home server" moved to an ⓘ button in the header that opens a native
  `popover` (works without JS).
- **Black hair and beard** on the avatar and portrait (sprite-local palette override, `h`/`H`).
- **Nala recoloured:** black coat with slightly lighter highlights, white chin tuft and white paw
  tips. The companion card still says "Keeshond (female)" from §9; change `speciesValue` in `ui.ts` if
  that's wrong.
- The OG image was re-rendered with the new colours.

### Later

- **Seasonal rooms** (decorations per season: e.g. a tree in winter, plants in spring) are noted in
  `docs/RPG-PLAN.md` as a later phase. Weather in the window by season comes first.

## Phase 6a: weather by season

- **Season at build time** (`src/lib/season.ts`, tested): meteorological seasons in UTC, Dec–Feb
  winter, Mar–May spring, Jun–Aug summer, Sep–Nov autumn. The nightly rebuild switches it; no JS.
- **Window per season** (daytime sky colour + details): winter overcast with snow piled on the sill
  and falling snow; spring sun, small clouds, a blossom branch and drifting petals; summer the old
  sun-and-clouds sky; autumn low grey clouds, rain and falling leaves. At night the moon and stars
  stay and the season's weather falls past them.
- **Weather = a 12×12 tile scrolled down the panes** in `steps()`, so it moves in whole art pixels;
  autumn has two layers (fast rain, slow leaves). Still with reduced motion.
- `sky-day` was renamed `sky-summer`.

## Round 3: panels as in-game windows (2026-12-20)

Florian found the full-screen panels intrusive: "just have the UI pop up over the game screen,
nothing bigger".

- **Desktop:** a panel opens as a window exactly over the game screen (the scene's frame). Header and
  menus stay visible and usable: another tab swaps the window, the same tab closes it. No inert
  page, no scroll lock.
- **Title bar** per window: icon + name, ◂ ▸ (previous / next panel) and ✕. The full-screen tab bar is
  gone. ←/→ step through panels while focus is in the window; Esc closes it and focus returns to
  what opened it.
- **Phones and tablets:** the scene is ~320 px wide there, so the window pops up from the bottom
  (78% of the screen height at most, with a margin all round and a light dim behind it).
- Panel text is back to the normal size; layouts collapse to one column in the window where needed.

## Round 4: game or classic, no more level/XP (2026-12-20)

Florian: "If they do not want the interactive curriculum, we show them the original website we had.
If they want it interactive, we show them the game mode." And: drop level and XP.

- **Classic site = the original portfolio from `main`** (72df875), restored as-is into
  `src/components/classic/` (Fraunces headings, sticky header, sections, round buttons) and served
  at **`/nl/cv/` and `/en/cv/`**: short, shareable with recruiters, same in both languages. Its
  header gets a "Game mode" link; its language link stays on the classic site.
- **Pixel styles are scoped to game pages** (`<html class="game">`, a `Base.astro` prop), so the
  classic site keeps its original look; the restored i18n keys (`nav`, section titles,
  `portraitAlt`, `seeWork`) are back. Fraunces is a dependency again.
- **Welcome dialogue** replaces the quest dialogue and its three choices (recruiter / website /
  exploring): one line saying what this is, then **Play** or **Classic site**. Copy is mine, flagged
  for Florian to adjust (`rpg.quest.line` / `ask` in `ui.ts`). Play starts the quest tracker and puts
  focus on the first tab. Without JS there's no welcome (nothing to play).
- **Remembered choice:** a `[data-view]` link stores `view` in localStorage (`public/theme.js`, which
  already runs before first paint). A visitor who chose classic and opens `/nl/` or `/en/` again is
  sent to the classic page with `location.replace`, unless the URL has a #panel (a link into the
  game). "Game mode" clears it.
- **Header (game):** level badge and XP bar removed (`lib/level.ts` deleted); the "Quest" button is
  gone (the welcome no longer needs reopening) and "Classic site" takes its place. The reward toast
  lost "+500 XP".
- **Dialogues under the room:** the welcome and the talk pages hang below the scene's frame (over the
  page, not the room), so Florian and Nala stay in view, on phones too.
- **Emoji → pixel icons** (scroll in the tracker); the welcome has none.
- **Side menus** start at the room's top and sit right next to it on desktop.
- **hreflang** alternates are per page (`/nl/cv/` ↔ `/en/cv/`).

## Round 5: the room as the menu, seasonal rooms, Recruit me, Inter (2026-12-20)

Florian: "Go ahead" (phase 7 steps 3 and 4, with the decorations as proposed), "Change guild to
Recruit me or something more fitting", and "The font isn't all that good, we might have to stick with
something more readable".

- **Objects in the room open panels:** bookshelf → Trophies, monitor → Quest log, controller → Side
  quests, desk drawers → Inventory, server rack → Recruit me. Not as proposed for Nala: clicking her
  stays "play" (zoomies), the most fun thing in the room; Companion is in the menu. No object for
  Stats. The spots are links (`#panel`), shown only with JS, with a name label on hover. They are
  `aria-hidden` and `tabindex="-1"`: mouse shortcuts only, the menus do the same for everyone.
- **Number keys 1–7** open the panels in menu order from anywhere (not while typing, not with
  Ctrl/Alt/Cmd); the same number again closes it. A small number badge on each tab shows only with a
  mouse and JS; tabs carry `aria-keyshortcuts`.
- **Welcome copy** now says "click around the room" (was "click me or Nala").
- **Decorations** (`decorOf()` in `src/lib/season.ts`, tested), chosen at build time like the
  weather: December = tree (twinkling), fairy lights on the window, Santa hats (Florian's follows his
  idle bob); 15–31 October = jack-o'-lantern and a bat flapping past the window; March–May = blossoms
  on the plant; June–August = a floor fan and a sunbeam (daytime only). The lights, tree and pumpkin
  glow at night. `SCENE_DATE=2026-10-20 npm run build` previews another date.
- **Guild → "Recruit me"** in English (matches the quest "Recruit the developer"). Dutch "Werf me
  aan" rather than "Rekruteer mij": natural Dutch for hiring, and short enough for its tab. Panel id
  and anchor are `#recruit`, the component `panels/Recruit.astro`. The menu's label: "Gear and
  contact" / "Uitrusting en contact".
- **Font:** game mode uses Inter for everything (bold for headings, menus and buttons);
  `@fontsource/pixelify-sans` is gone. The OG image was re-rendered in Inter.
- **Tracker** always sits under the room, full width, objectives in two columns: over the room it
  covered Florian (1024 px) or the clickable monitor and server rack (1440 px).
- Tab labels are 1 rem (was 1.125) so every label fits one line in both languages.

## Round 6: speech bubbles instead of a dialogue box (2026-12-20)

Florian: the dialogue box "breaks the immersion so hard… make them actual chat bubbles attached to
the sprite of the avatar… the text spam feels so insane". Also: go back to the scratch board for
more ideas (→ `docs/RPG-IDEAS.md`).

- **Speech bubble attached to Florian** (`rpg/Chat.astro`): a game-style bubble with a pixel tail
  pointing at him, a gold speaker tag, one sentence per line. Click the bubble, ▼ or Enter for the
  next line; on the last line the choices appear inside the bubble. ✕ or Esc closes it.
- **Placement:** when the room is drawn at 4× or more, the bubble floats in the room above his
  head (over the window and wall), tail pointing down at him. Smaller rooms have no room for it,
  so it hangs right under the room in the page flow (pushes the menus down), with a double-size
  tail pointing up at him.
- **The outline and tail pixels are one art pixel** (`--px`, at least 3 CSS px), so the bubble looks
  drawn at the same scale as the room. Fixed light colours in both themes, like a game's text box.
- **Conversations:** welcome on the first visit ("Hi, I'm Florian." → what this is → Let's play /
  Classic site); clicking Florian later opens a topic menu: Who are you? / What do you work with? /
  Where have you worked? / Can you build my website? Answers are the tagline, the two about
  paragraphs and the freelance intro, **split into sentences** (no new facts); each ends with a
  button that opens the matching window (Quest log, Stats, Recruit me) or "Ask something else".
  The questions, the welcome lines and "Every job I've had is a quest in my quest log" are my
  wording, flagged for Florian (`rpg.chat` in `ui.ts`).
- **Florian talks:** while a line types he bobs quickly (his Santa hat follows). Reduced motion:
  lines appear at once, no bob.
- **Screen readers** get each whole line at once through a live region; the typed copy is
  `aria-hidden`. The bubble is a non-modal `role="dialog"` labelled by the speaker tag. Focus goes
  to ▼ or the first choice when you open it yourself; the first-visit welcome doesn't take focus.
- **Without JS** the old about box stays, as a plain box under the room.
- Removed: the dialogue-box welcome, the paged about dialogue and its Next/CTA logic.

## v2: the whole screen is the game (2026-12-20)

Florian: make the whole screen a game, a tutorial when someone boots in, more beautiful buttons,
room for the long content, more love for the big pages; analyse and design first, "go hard, no
mistakes, make it beautiful". Analysis, design and plan: `docs/RPG-V2.md`. What I decided:

- **Two layouts, one breakpoint:** the _game screen_ at ≥ 48 rem wide **and** ≥ 34 rem tall (one
  viewport, no page scroll with JS), _handheld_ below that (stacked, scrolls). Landscape phones are
  handheld: 390 px of height can't hold a room and a HUD.
- **The room fills the window:** wall, skirting and floor are separate layers spanning the screen,
  aligned to the room box, which sits in the middle at 46% height. `--px` goes up to 8 by viewport
  height and width (global.css). The night overlay, glows and a soft vignette cover the whole screen.
- **Every window has an object** (design §2.4): bookshelf → Stats (was Trophies), new quest board →
  Quest log (was the monitor), new trophy shelf → Trophies, monitor → Inventory (was the drawers),
  new bowl → Companion, controller → Side quests, rack → Recruit me. Nala stays zoomies.
- **HUD instead of a web header:** a character plate (portrait, name, class, location) and a tray
  (Download CV in gold, contact, classic site, theme, info, language). Below 72 rem contact and
  classic show icons only. Phones: Download CV gets a full row, five equal buttons under it.
- **Hotbar instead of side menus:** seven slots with key, icon and name; lit in the window's accent
  when open; ←/→ move, number keys open. Phones: a 4 + 3 grid, labels may wrap.
- **Game UI kit** (global.css, scoped to `html.game`): chrome panels, `.btn` / `.btn.gold`, notched
  outlines, accent per window, rarity colours. Chrome looks the same by day and night; window
  contents follow the theme.
- **Windows:** centred over the dimmed room (the dim is a `::after` on the screen; the hotbar stays
  above it and usable), 72 rem wide, from the top to just above the hotbar; full-screen sheets on
  phones. Title band in the accent colour with the icon in a socket and a subtitle computed from
  the data. Recruit me's copper was darkened to `#8a552e` for 4.5:1 with white subtitle text.
- **Rarity:** months of work experience, < 12 common, 12–23 magic, 24–47 rare, ≥ 48 legendary
  (`rarityOf`, tested); self-taught has none. Always shown with a word (tag) or a text line, never
  colour alone. Projects: featured = legendary, others rare (game flavour, no new facts).
- **Contents:** Stats = character sheet with totals (work experience via `experienceMonths`, a
  union of job months, tested); Quest log = journal with CSS-only selection (radio group +
  `:has()`, works without JS; ←/→ inside it don't switch windows because the radios are inputs);
  Inventory slots show time used under each item instead of hover-only tooltips (keyboard and
  touch users would miss those).
- **Tracker:** top right on the game screen; starts collapsed when it would cover the room's
  furniture (`collapsed: null` = not chosen yet), stacked under the room on phones.
- **Title screen:** decided before the first paint by `theme.js` (`html.boot`: game home page, no
  hash, no finished welcome), so there's no flash. Header and main are `inert` behind it; number
  keys are ignored. Safety net: if the module never runs (`html.ready`), the title hides itself
  after 4 s. Start or Enter; the title slides away in 5 steps (instant with reduced motion).
- **Tutorial** (copy mine, flagged: `rpg.chat.tutorial`, `rpg.boot`): the welcome conversation with
  a spotlight per line (`data-spot` on the line): hotbar, quest board (all object names shown), tray.
  The spotlight is positioned through CSSOM (allowed by the CSP, unlike style attributes) and only
  scrolls when its target is off-screen (on the game screen nothing may move). Phones: the bubble
  sits fixed at the bottom during the tour.
- **Bubble in the room** is 96 art px wide (was 128) so the bookshelf's and rack's labels stay
  visible; object labels are smaller (3.4 art px, at least 12 px) and placed per object.
- **Tests:** `game.mjs` (99 checks: boot, tutorial, windows, keys, hash/back, objects, talking,
  quest, layouts at 6 sizes, phones, no-JS, a blocked script) and axe over 21 page states replace
  the v1 walkthrough.
