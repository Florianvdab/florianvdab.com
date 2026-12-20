// Sprite pipeline core: parse character-grid sprites and encode them as PNG.
// Only Node built-ins (node:zlib), so it runs without any install. Used by render.mjs and the tests.
import { crc32, deflateSync } from 'node:zlib';

/**
 * @typedef {[number, number, number, number]} Rgba
 * @typedef {{ width: number, height: number, frames: string[][], palette: Map<string, Rgba> }} Sprite
 */

/** The transparent pixel. Always available, can't be redefined. */
export const TRANSPARENT = '.';

/**
 * "#rgb", "#rrggbb" or "#rrggbbaa" → [r, g, b, a].
 * @param {string} value
 * @returns {Rgba}
 */
export function parseColor(value) {
  const hex = value.replace(/^#/, '');
  if (!/^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) {
    throw new Error(`Bad colour "${value}": use #rgb, #rrggbb or #rrggbbaa`);
  }
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const channels = full.match(/../g).map((pair) => parseInt(pair, 16));
  return /** @type {Rgba} */ (channels.length === 3 ? [...channels, 255] : channels);
}

/**
 * Parses palette lines: `k #2b1a10` (one character, whitespace, a colour). `#` starts a comment.
 * @param {string} text
 * @returns {Map<string, Rgba>}
 */
export function parsePalette(text) {
  const palette = new Map();
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const match = line.match(/^(\S)\s+(#[0-9a-fA-F]+)\s*(?:#.*)?$/);
    if (!match) throw new Error(`palette line ${i + 1}: expected "<char> #colour", got "${line}"`);
    const [, char, color] = match;
    if (char === TRANSPARENT)
      throw new Error(`palette line ${i + 1}: "." is reserved for transparent`);
    palette.set(char, parseColor(color));
  });
  return palette;
}

/**
 * Parses a sprite file. Layout:
 *
 *     # comment
 *     k #2b1a10        palette entries (added to / overriding the shared palette)
 *     ---              starts a frame; frames become one horizontal sheet
 *     ..kk..           one character per pixel, "." = transparent
 *
 * All rows of all frames must have the same width, all frames the same height.
 * @param {string} text
 * @param {Map<string, Rgba>} [shared] the shared palette (design/sprites/palette.txt)
 * @returns {Sprite}
 */
export function parseSprite(text, shared = new Map()) {
  const lines = text.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((line) => line.trim() === '---');
  if (first === -1) throw new Error('no frame: a sprite needs at least one "---" line');

  const palette = new Map([...shared, ...parsePalette(lines.slice(0, first).join('\n'))]);
  /** @type {string[][]} */
  const frames = [];
  /** @type {number[]} */
  const frameStart = [];
  lines.slice(first).forEach((raw, offset) => {
    const lineNo = first + offset + 1;
    const line = raw.trimEnd();
    if (line.trim() === '---') {
      frames.push([]);
      frameStart.push(lineNo);
      return;
    }
    if (!line || line.startsWith('#')) return;
    for (const char of line) {
      if (char !== TRANSPARENT && !palette.has(char)) {
        throw new Error(`line ${lineNo}: unknown colour "${char}"`);
      }
    }
    /** @type {string[]} */ (frames.at(-1)).push(line);
  });

  const height = frames[0].length;
  const width = frames[0][0]?.length ?? 0;
  if (!height || !width) throw new Error('empty frame');
  frames.forEach((rows, f) => {
    if (rows.length !== height) {
      throw new Error(
        `frame ${f + 1} (line ${frameStart[f]}): ${rows.length} rows, expected ${height}`,
      );
    }
    rows.forEach((row, r) => {
      if (row.length !== width) {
        throw new Error(
          `frame ${f + 1}, row ${r + 1} (line ${frameStart[f] + 1 + r}): ${row.length} pixels wide, expected ${width}`,
        );
      }
    });
  });
  return { width, height, frames, palette };
}

/**
 * Lays the frames out left to right as RGBA pixels, scaled up by a whole number (nearest neighbour).
 * @param {Sprite} sprite
 * @param {number} [scale]
 * @returns {{ width: number, height: number, data: Uint8Array }}
 */
export function toSheet(sprite, scale = 1) {
  if (!Number.isInteger(scale) || scale < 1) throw new Error('scale must be a whole number ≥ 1');
  const width = sprite.width * sprite.frames.length * scale;
  const height = sprite.height * scale;
  const data = new Uint8Array(width * height * 4);
  sprite.frames.forEach((rows, f) => {
    rows.forEach((row, y) => {
      [...row].forEach((char, x) => {
        if (char === TRANSPARENT) return;
        const rgba = /** @type {Rgba} */ (sprite.palette.get(char));
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const px = (f * sprite.width + x) * scale + dx;
            const py = y * scale + dy;
            data.set(rgba, (py * width + px) * 4);
          }
        }
      });
    });
  });
  return { width, height, data };
}

/** @param {string} type @param {Uint8Array} body */
function chunk(type, body) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
  return Buffer.concat([head, body, crc]);
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Encodes RGBA pixels as a PNG (8-bit RGBA, filter 0 on every row).
 * @param {number} width
 * @param {number} height
 * @param {Uint8Array} rgba width × height × 4 bytes
 * @returns {Buffer}
 */
export function encodePng(width, height, rgba) {
  if (rgba.length !== width * height * 4) {
    throw new Error(`expected ${width * height * 4} bytes of RGBA, got ${rgba.length}`);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.writeUInt8(8, 8); // bit depth
  header.writeUInt8(6, 9); // colour type: RGBA
  // compression, filter and interlace methods stay 0
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  }
  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', new Uint8Array(0)),
  ]);
}
