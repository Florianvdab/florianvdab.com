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
