# RPG v2: the whole screen is the game

Florian, 2026-12-20: "Why limit ourselves to such a small part of the screen… once someone boots
into it we could do something tutorial-like to introduce ourselves… turn the buttons into
something more beautiful… a lot more space for the long stuff such as inventory or work
experience… those big pages could also use a bit more love. Analyse first, design, etc. Go hard,
no mistakes, make it beautiful."

This document is the analysis, the design and the build plan. Decisions made along the way go
to `docs/RPG-DECISIONS.md` ("v2").

## 1. Analysis: where v1 falls short

| Area           | Now                                                                        | Problem                                                                                                     |
| -------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Screen use     | A 160×104 room in the middle; menus in two columns; a beige page around it | At 1440×900 the room is ~35% of the screen. The rest is page, so it reads as "a website with a game in it". |
| Menus          | Two stacks of flat tabs left and right                                     | Look like form buttons, not game UI. Far from the room on wide screens; a 2-column grid on phones.          |
| Header         | A web header with 6 buttons                                                | Website chrome on top of a game.                                                                            |
| First visit    | A speech bubble with three lines                                           | No sense of "starting a game"; nothing shows you where things are.                                          |
| Windows        | Exactly the room's size (~640×416 at 1440 wide)                            | Long content (four jobs with 5–7 highlights, tools, projects) scrolls in a letterbox.                       |
| Window content | Mostly stacked text with small headings                                    | Every bullet of every job at once ("text spam"); no hierarchy, little colour.                               |
| Colour         | Cream, sage, copper, espresso                                              | Beige on beige; colour doesn't carry meaning.                                                               |

Constraints that stay: static Astro, CSP (`script-src 'self'; style-src 'self'`), no inline
script or style, two JS files (theme.js + one module), works without JS, nl + en, light + dark,
360 px phones, reduced motion, WCAG AA, no invented facts (UI lines are mine and flagged), the
classic site stays as the no-game option.

Content notes for Florian (not changed, his copy): the home-server project still mentions
Jellyfin (replaced by Plex in October); "This website" says it ships zero client-side JavaScript.

## 2. Design

### 2.1 Concept

The browser window **is** the game screen. The room fills it edge to edge: the wall and the
floorboards continue to the screen's edges, the furniture sits in the middle, drawn as large as
the screen allows. Game UI floats on top of the room, like in an RPG:

```
┌────────────────────────────────────────────────────────────────────────┐
│ ┌──────────────────────┐                     ┌──────────────────────┐  │
│ │ ▣ FLORIAN V.         │  wall continues      │ ⬇ CV  ✉  ▤  ☾  ⓘ  NL │  │
│ │   Full-stack dev     │                      └──────────────────────┘  │
│ └──────────────────────┘    🏆   [window]     [quest board]  ┌────────┐ │
│                            [shelf]                            │ QUEST  │ │
│                            [books]   Florian    [desk+monitor]│ ☐ ☐ ☐  │ │
│                                      🐕 Nala    [rack]        └────────┘ │
│ ═══════════════════════ floorboards continue ══════════════════════════ │
│          ┌───┬───┬───┬───┬───┬───┬───┐                                 │
│          │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │ 7 │   ← hotbar (the menu)           │
│          └───┴───┴───┴───┴───┴───┴───┘                                 │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Layouts per device

- **Game screen** (≥ 48 rem wide and ≥ 34 rem tall: laptops, desktops, tablets): exactly one
  viewport, no page scroll (with JS). The room's art pixel `--px` is the largest whole number
  that fits both ways: 3 → 8 by height steps (34/42/52/62/72/84 rem) and width (160·px + margins).
  HUD in the four corners, hotbar bottom centre, speech bubble above Florian, windows centred.
- **Handheld** (phones, small landscape): the page scrolls. Compact character plate and tray on
  top, then the room full width (wall and floor to the edges), the bubble under it, the tracker,
  and the hotbar as a 4 + 3 grid of big slots. Windows are full-screen sheets.
- **Without JS:** the game screen is the first screen (static room, hotbar links), then every
  window as a normal section below it. No title screen, no tutorial.

### 2.3 Visual language

- **Game UI chrome:** dark wood/leather panels (`#2b1a10`) with a 1 px gold inner line and a
  bevel (light top-left, dark bottom-right), notched pixel corners. Text on chrome is cream;
  highlights gold (`#f2c94c`). Content inside windows sits on parchment (`#f7f1de`) with espresso
  text. Chrome looks the same in light and dark mode (it's the game's UI); the room switches day
  and night.
- **Buttons:** three kinds, all pixel-beveled and "pressing" on click.
  1. _Slot_ (hotbar, inventory): square, dark inset, icon at 3×, key number top-left, gold frame
     on hover/focus, lit frame + glow when its window is open.
  2. _Chrome button_ (tray, window controls, bubble choices): dark with cream label + icon.
  3. _Gold button_ (the one main action in a context: Start, Download CV, Let's play): gold
     with espresso label.
- **Accent per window** (title band colour, also the slot's glow): Stats red `#b8323a`, Quest log
  gold `#e0a82e`, Trophies purple `#6f4a9a`, Inventory blue `#356a9c`, Companion green `#3a7a3f`,
  Side quests teal `#2a7773`, Recruit me copper `#9d6638`. Light text on all but gold; title
  text is large and bold (≥ 4.5:1 checked anyway).
- **Rarity** (Diablo-style), computed from months of work experience with a skill or tool:
  common < 12 (grey `#7c7c7c`), magic 12–23 (blue `#356a9c`), rare 24–47 (gold `#c8962e`),
  legendary ≥ 48 (orange `#d0601c`); self-taught = no work data, shown as grey chips. Colour is
  always paired with a text label (never colour alone).
- **Type:** Inter only. Headings 800, UI labels 700, uppercase only for short labels.

### 2.4 The room

- Wall, skirting and floor are separate layers spanning the whole screen, aligned to the room's
  origin, so the room continues to the edges.
- Every window gets an object in the room (and the hotbar):
  bookshelf → Stats · **quest board** (new, on the wall above the desk) → Quest log · **trophy
  shelf** (new, on the wall above the bookshelf) → Trophies · monitor → Inventory · controller →
  Side quests · **Nala's bowl** (new, by her) → Companion · server rack → Recruit me. Nala
  herself: zoomies. Florian: talk.
- Hover/focus on an object: name tag in the room. During the tutorial: sparkles on them.

### 2.5 Boot and tutorial (first visit, with JS)

1. **Title screen:** the room dark behind a vignette; big title "FLORIAN VANDENABEELE", class
   line, a blinking gold **▶ Start** (Enter works), small "Classic site" link and the language
   switch. Returning visitors skip it.
2. **Start:** the title slides away (stepped), the lights come on (night overlay fades in steps).
3. **Tutorial** (Florian's bubble + a spotlight that dims everything except one thing):
   1. "Hi, I'm Florian." / "This is my CV, as a little game." (no spotlight)
   2. Spotlight the hotbar: "Everything about me is in this bar. Number keys 1–7 work too."
   3. Spotlight the quest board, sparkles on all objects: "Or click things in the room. My
      quest log hangs on the wall."
   4. Spotlight the tray: "In a hurry? My CV and contact details are always up here."
   5. "Have fun!" → the quest tracker slides in: Recruit the developer.
      "Skip" is always visible; Esc skips. Screen readers get the lines (live region); focus moves
      to "Next". Reduced motion: no slide/pulse, instant spotlight.

### 2.6 Windows (big pages)

Centred over the dimmed room, leaving the hotbar visible and usable: width min(72 rem, 94 vw),
from the top margin to just above the hotbar. Chrome frame; a title band in the window's accent
colour with its icon at 3×, the title, a **computed subtitle** (e.g. "4 quests · 5 yrs 10 mos"),
◂ ▸ ✕. Parchment body, scrolls inside. Handheld: full-screen sheet.

- **Stats → character sheet.** Left: Florian's portrait in a frame, class, location, computed
  totals (years of experience, quests completed, projects). Right: skill groups as cards, each
  skill one line: name, rarity tag, months, a bar in its rarity colour. Rarity legend on top.
- **Quest log → journal.** Two panes: the quest list (role, company, years, Active badge) and the
  selected quest's page: title, company/client, dates + duration, place/mode/type tags, summary,
  objectives with pixel check marks, rewards (skills as rarity chips). Pure CSS selection (radio
  group), so it works without JS too. Handheld: list, then the page under it.
- **Trophies → trophy hall.** Featured projects as large cards with a legendary frame; others
  smaller. Pitch, up to 5 highlights, tech chips, link buttons.
- **Inventory → equipment + backpack.** The AI way of working as five equipped items (icon
  slots with their text), tools as rarity-framed slots with a game tooltip on hover/focus.
- **Companion → pet card.** Nala large on her rug, name plate, info, stats in green bars.
- **Side quests → quest cards** with big icons and genre icons; sports = unstarted, 0 % bar.
- **Recruit me → two offers:** "Hire me for a website" (perks + mail button) and "Recruit me"
  (big buttons: email, LinkedIn, GitHub, download CV).

## 3. Build plan

Each step ends with: format, check, test, build, scripted walkthrough + axe, screenshots at
1440×900, 1920×1080, 1024×768, 768×1024, 390×844 and 360×780 (nl + en, light + dark), commit.

1. ✅ **v2-1 Stage:** full-screen room (wall/floor layers, origin-aligned sprites), `--px` by
   viewport, new objects (quest board, trophy shelf, bowl) and hotspots, game-screen vs handheld
   layouts, page scroll lock in game-screen mode.
2. ✅ **v2-2 HUD:** character plate, tray, hotbar (replaces the side menus), tracker overlay,
   button system (slot, chrome, gold), bubble restyle to match.
3. ✅ **v2-3 Windows:** big window shell with accent title bands and computed subtitles.
4. ✅ **v2-4 Window contents:** character sheet, journal, trophy hall, equipment + backpack, pet
   card, side quests, recruit; rarity system (tested lib).
5. ✅ **v2-5 Boot + tutorial:** title screen, spotlight tutorial, skip, state.
6. ✅ **v2-6 Polish & verify:** no-JS, reduced motion, keyboard paths, contrast, performance, docs,
   README screenshot, production image.
