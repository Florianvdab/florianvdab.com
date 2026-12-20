import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  encodePng,
  parseColor,
  parsePalette,
  parseSprite,
  pngToIco,
  toSheet,
  toSvg,
} from './lib.mjs';

describe('parseColor', () => {
  it('reads #rgb, #rrggbb and #rrggbbaa', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255, 255]);
    expect(parseColor('#9d6638')).toEqual([157, 102, 56, 255]);
    expect(parseColor('#00000080')).toEqual([0, 0, 0, 128]);
  });

  it('rejects anything else', () => {
    expect(() => parseColor('#12')).toThrow(/Bad colour/);
    expect(() => parseColor('red')).toThrow(/Bad colour/);
  });
});

describe('parsePalette', () => {
  it('maps characters to colours and skips comments', () => {
    const palette = parsePalette('# heading\no #9d6638  # copper\n\nc #f7f1de');
    expect([...palette.keys()]).toEqual(['o', 'c']);
    expect(palette.get('o')).toEqual([157, 102, 56, 255]);
  });

  it('reserves "." for transparent', () => {
    expect(() => parsePalette('. #000')).toThrow(/reserved/);
  });

  it('reports malformed lines', () => {
    expect(() => parsePalette('oo #000')).toThrow(/line 1/);
  });
});

describe('parseSprite', () => {
  const shared = parsePalette('a #000000\nb #ffffff');

  it('reads frames and merges the shared palette with local entries', () => {
    const sprite = parseSprite('z #ff0000\n---\nab\nz.\n---\nba\n.z\n', shared);
    expect(sprite.width).toBe(2);
    expect(sprite.height).toBe(2);
    expect(sprite.frames).toEqual([
      ['ab', 'z.'],
      ['ba', '.z'],
    ]);
    expect(sprite.palette.get('z')).toEqual([255, 0, 0, 255]);
  });

  it('lets a sprite override a shared colour', () => {
    expect(parseSprite('a #123456\n---\na', shared).palette.get('a')).toEqual([18, 52, 86, 255]);
  });

  it('rejects unknown colours with the line number', () => {
    expect(() => parseSprite('---\nab\nq.', shared)).toThrow(/line 3: unknown colour "q"/);
  });

  it('rejects ragged rows and frames of different heights', () => {
    expect(() => parseSprite('---\nab\na', shared)).toThrow(/1 pixels wide, expected 2/);
    expect(() => parseSprite('---\nab\nab\n---\nab', shared)).toThrow(/1 rows, expected 2/);
  });

  it('needs at least one frame', () => {
    expect(() => parseSprite('a #000', shared)).toThrow(/no frame/);
  });
});

describe('toSheet', () => {
  it('lays frames out left to right and leaves "." transparent', () => {
    const sheet = toSheet(parseSprite('---\na.\n---\n.b', parsePalette('a #010203\nb #040506')));
    expect(sheet.width).toBe(4);
    expect(sheet.height).toBe(1);
    expect([...sheet.data]).toEqual([1, 2, 3, 255, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 6, 255]);
  });

  it('scales by whole numbers with nearest neighbour', () => {
    const sheet = toSheet(parseSprite('---\na', parsePalette('a #ffffff')), 3);
    expect(sheet.width).toBe(3);
    expect(sheet.height).toBe(3);
    expect(sheet.data.every((v) => v === 255)).toBe(true);
    expect(() => toSheet(parseSprite('---\na', parsePalette('a #fff')), 1.5)).toThrow();
  });
});

describe('encodePng', () => {
  /** Splits a PNG into its chunks, checking the signature on the way. */
  function chunks(png: Buffer) {
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const out: { type: string; data: Buffer }[] = [];
    for (let at = 8; at < png.length;) {
      const length = png.readUInt32BE(at);
      out.push({
        type: png.toString('ascii', at + 4, at + 8),
        data: png.subarray(at + 8, at + 8 + length),
      });
      at += 12 + length;
    }
    return out;
  }

  it('writes a valid RGBA PNG whose pixels round-trip', () => {
    const rgba = new Uint8Array([255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 0, 1, 2, 3, 4]);
    const parts = chunks(encodePng(2, 2, rgba));
    expect(parts.map((c) => c.type)).toEqual(['IHDR', 'IDAT', 'IEND']);

    const ihdr = parts[0]!.data;
    expect(ihdr.readUInt32BE(0)).toBe(2);
    expect(ihdr.readUInt32BE(4)).toBe(2);
    expect(ihdr[8]).toBe(8); // bit depth
    expect(ihdr[9]).toBe(6); // RGBA

    const raw = inflateSync(parts[1]!.data);
    // Each row: filter byte 0 + 2 pixels × 4 bytes.
    expect([...raw]).toEqual([0, ...rgba.subarray(0, 8), 0, ...rgba.subarray(8)]);
  });

  it('writes correct chunk CRCs', () => {
    const png = encodePng(1, 1, new Uint8Array([0, 0, 0, 0]));
    // IEND is always the same 12 bytes.
    expect([...png.subarray(-12)]).toEqual([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
  });

  it('checks the buffer size', () => {
    expect(() => encodePng(2, 2, new Uint8Array(4))).toThrow(/expected 16 bytes/);
  });
});

describe('pngToIco', () => {
  it('wraps the PNG after a one-image ICO header', () => {
    const png = encodePng(1, 1, new Uint8Array([0, 0, 0, 0]));
    const ico = pngToIco(png, 32);
    expect(ico.readUInt16LE(2)).toBe(1); // icon
    expect(ico.readUInt16LE(4)).toBe(1); // one image
    expect(ico[6]).toBe(32);
    expect(ico.readUInt32LE(14)).toBe(png.length);
    expect(ico.subarray(22).equals(png)).toBe(true);
  });
});

describe('toSvg', () => {
  it('merges runs of one colour into a rect and skips transparent pixels', () => {
    const svg = toSvg(parseSprite('---\naa.b', parsePalette('a #ff0000\nb #00ff0080')));
    expect(svg).toContain('viewBox="0 0 4 1"');
    expect(svg).toContain('<rect x="0" y="0" width="2" height="1" fill="#ff0000"/>');
    expect(svg).toContain('<rect x="3" y="0" width="1" height="1" fill="#00ff0080"/>');
    expect(svg.match(/<rect/g)).toHaveLength(2);
  });
});
