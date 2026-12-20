#!/usr/bin/env node
// Renders every design/sprites/*.txt (except palette.txt) to src/assets/sprites/<name>.png,
// plus the scaled exports listed below. `npm run sprites`. Format: see design/README.md.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng, parsePalette, parseSprite, pngToIco, toSheet, toSvg } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outDir = path.join(root, 'src/assets/sprites');

/** Extra renders for files that must exist at a fixed size or format. */
const exports = [
  { sprite: 'favicon', scale: 2, out: 'public/favicon.ico', format: 'ico' },
  { sprite: 'favicon', out: 'public/favicon.svg', format: 'svg' },
  { sprite: 'apple-touch-icon', scale: 10, out: 'public/apple-touch-icon.png', format: 'png' },
];

const shared = parsePalette(readFileSync(path.join(here, 'palette.txt'), 'utf8'));
const only = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

let failed = false;
const sprites = new Map();
for (const file of readdirSync(here).filter((f) => f.endsWith('.txt') && f !== 'palette.txt')) {
  const name = file.slice(0, -4);
  if (only.length && !only.includes(name)) continue;
  try {
    const sprite = parseSprite(readFileSync(path.join(here, file), 'utf8'), shared);
    sprites.set(name, sprite);
    const sheet = toSheet(sprite);
    writeFileSync(
      path.join(outDir, `${name}.png`),
      encodePng(sheet.width, sheet.height, sheet.data),
    );
    const frames = sprite.frames.length;
    console.log(
      `${name}.png  ${sprite.width}×${sprite.height}${frames > 1 ? ` × ${frames} frames` : ''}`,
    );
  } catch (error) {
    failed = true;
    console.error(`design/sprites/${file}: ${error instanceof Error ? error.message : error}`);
  }
}

for (const job of exports) {
  const sprite = sprites.get(job.sprite);
  if (!sprite) continue;
  const out = path.join(root, job.out);
  if (!existsSync(path.dirname(out))) mkdirSync(path.dirname(out), { recursive: true });
  if (job.format === 'svg') {
    writeFileSync(out, toSvg(sprite));
  } else {
    const sheet = toSheet(sprite, job.scale);
    const png = encodePng(sheet.width, sheet.height, sheet.data);
    writeFileSync(out, job.format === 'ico' ? pngToIco(png, sheet.width) : png);
  }
  console.log(job.out);
}

if (failed) process.exit(1);
