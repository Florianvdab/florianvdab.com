# RPG ideas board

Scratch board for making the character screen feel like a game rather than a CV in a frame
(Florian, 2026-12-20: "extremely intuitive, fun and a different way of learning about me and my
work… the text spam feels insane"). Nothing here is decided; ✅ = built, the rest is a proposal.
Rule that still holds: no invented facts or project copy. Short UI lines are fine, flagged for
Florian.

## The big problems

1. **Text walls.** Panels show everything at once (every bullet of every job, every tool).
2. **The room is decoration.** The interesting stuff happens in windows that cover it.
3. **Beige on beige.** Little colour, few accents, nothing says "this matters".

## Talking (dialogue)

- ✅ **Speech bubbles attached to Florian**: one sentence at a time, tail pointing at him,
  choices inside the bubble, he bobs while talking. Under the room on small screens.
- ✅ **Topic menu** when you click him: who are you / what do you work with / where have you
  worked / can you build my website. Answers come from the existing copy, one sentence per line,
  and end in a button that opens the matching window.
- **Nala talks too**: a small "Woof!" bubble with her own tag colour; clicking her a few times
  unlocks a hidden "Good girl" achievement.
- **Objects talk**: hovering the monitor/bookshelf shows a one-line flavour bubble from the
  object ("3 quests completed", "4 trophies on display"), computed from the data, not invented.
- **Florian walks to what you clicked**: before the Quest log opens he steps to the monitor
  (CSS `translate` in whole art pixels, 300 ms). Makes the room the place where things happen.

## Less text, more game (panels)

- **Summary first, details on demand.** Each quest card shows company, role, years and three
  icon "loot" chips; the highlights fold out (`<details>`, no JS needed).
- **Rarity colours (Diablo-style)** for skills and tools, computed from months of experience:
  < 1 yr common (grey), 1–2 magic (blue), 2–4 rare (yellow), 4+ legendary (orange). Colour
  becomes information instead of decoration, and it reads in a second.
- **Item tooltips** instead of lists: hover/focus an inventory slot to see a game tooltip
  (name in rarity colour, "Used for 3 yrs 4 mos", where it was used).
- **Stats as a radar or a short bar list per group**, top 3 visible, "+ 9 more" expands.
- **Trophies as framed pictures on the wall**: the bookshelf/wall shows small trophy sprites;
  clicking one opens just that project as a card.
- **Quest log as a map**: jobs as stops on a little path (2021 → now), current job glowing.

## Colour and accents

- **Accent palette from the sprites**: gold (#f2c94c) for "new / important", the LED green for
  "active", screen blue for links, red for the one call to action. Applied to window title bars
  per panel (each panel its own colour band) and to the tab cursor.
- **Window title bars with colour**, a pixel icon and a short subtitle ("4 quests · 5 years").
- **Achievement toasts** in gold with an icon ("Quest log read!") instead of only ticking a box.
- **A glow on what you can click** the first time (a single sparkle over the monitor/bookshelf),
  gone after you've clicked one.

## Using the game screen

- **Day/night by clicking the lamp** (same as the theme toggle).
- **The window is a clock**: build-time season already; could add a sunset tint at night.
- **Tracker objectives point into the room**: "Read the quest log" shows a small arrow over the
  monitor.

## Proposed order

1. Panels: summary first + rarity colours + coloured title bars (biggest cut in text walls).
2. Florian walks to what you clicked + objects with flavour bubbles.
3. Achievement toasts and the first-time sparkle.
4. Nala bubble, lamp = theme switch.
