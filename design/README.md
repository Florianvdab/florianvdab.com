# Design sources

Sources for the generated images in `public/`. Edit these, then re-render.

| Source                                      | Output                                                    |
| ------------------------------------------- | --------------------------------------------------------- |
| `sprites/*.txt`                             | `src/assets/sprites/*.png` (`npm run sprites`, see below) |
| `sprites/favicon.txt`                       | `public/favicon.ico` (32×32) + `public/favicon.svg`       |
| `sprites/apple-touch-icon.txt`              | `public/apple-touch-icon.png` (180×180)                   |
| `og-image.html` (uses the rendered sprites) | `public/og-image.png` (1200×630 social preview, Chromium) |

The OG image needs Chromium. Render it with headless Chromium in Docker, from the repo root (after `npm ci`, so the fonts exist):

```sh
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/repo" -w /repo \
  --entrypoint sh zenika/alpine-chrome:with-node -c \
  'npm i -s --prefix /tmp/r puppeteer-core >/dev/null && cp design/render.mjs /tmp/r/ && node /tmp/r/render.mjs'
```

## Sprites (pixel art as code)

Every sprite on the site is a text file in `design/sprites/`, rendered to PNG with `npm run sprites`
(Node only, no dependencies). Output goes to `src/assets/sprites/<name>.png`; commit both.

```text
# comment
z #ff0000          extra palette entries for this sprite (one character, a colour)
---                starts a frame; several frames become one horizontal sprite sheet
..zz..             one character per pixel; "." is transparent
.zeez.
```

- `design/sprites/palette.txt` is the shared palette (site colours, skin, hair, wood, LEDs …).
- All rows of a frame have the same width; all frames the same height. Errors name the line.
- `npm run sprites avatar nala` renders only those two.
- The scene scales sprites by whole numbers in CSS (`image-rendering: pixelated`), so draw at 1×.
- Downloaded art (if any) goes next to the sources as plain PNG, with its licence in `CREDITS.md`.
