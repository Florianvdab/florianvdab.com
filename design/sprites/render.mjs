#!/usr/bin/env node
// Renders every design/sprites/*.txt (except palette.txt) to src/assets/sprites/<name>.png,
// plus the scaled exports listed below. `npm run sprites`. Format: see design/README.md.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng, parsePalette, parseSprite, toSheet } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outDir = path.join(root, 'src/assets/sprites');

/** Extra renders at a whole-number scale, for files that must exist at a fixed size. */
const exports = [];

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
  const sheet = toSheet(sprite, job.scale);
  const out = path.join(root, job.out);
  if (!existsSync(path.dirname(out))) mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, encodePng(sheet.width, sheet.height, sheet.data));
  console.log(`${job.out}  ${sheet.width}×${sheet.height}`);
}

if (failed) process.exit(1);
