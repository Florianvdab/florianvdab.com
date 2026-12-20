import { describe, expect, it } from 'vitest';
import { formatMonths } from './duration';
import { characterLevel, firstStart } from './level';

const at = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 15));

describe('characterLevel', () => {
  it('counts full years since the first job', () => {
    expect(characterLevel('2021-02', at(2026, 12))).toEqual({
      level: 5,
      monthsIntoLevel: 10,
      monthsToNext: 2,
      progress: 10 / 12,
    });
  });

  it('levels up in the anniversary month', () => {
    expect(characterLevel('2021-02', at(2027, 1)).level).toBe(5);
    expect(characterLevel('2021-02', at(2027, 2))).toMatchObject({
      level: 6,
      monthsToNext: 12,
      progress: 0,
    });
  });

  it('starts at level 0 in the first month', () => {
    expect(characterLevel('2026-12', at(2026, 12))).toMatchObject({ level: 0, monthsToNext: 12 });
  });

  it('rejects a first job in the future', () => {
    expect(() => characterLevel('2027-01', at(2026, 12))).toThrow(/future/);
  });
});

describe('firstStart', () => {
  it('picks the earliest start', () => {
    expect(firstStart([{ start: '2023-09' }, { start: '2021-02' }, { start: '2025-06' }])).toBe(
      '2021-02',
    );
  });
});

describe('formatMonths', () => {
  it('formats months in both languages', () => {
    expect(formatMonths(2)).toBe('2 mos');
    expect(formatMonths(14, 'nl')).toBe('1 jaar 2 maanden');
  });

  it('rejects zero or fractions', () => {
    expect(() => formatMonths(0)).toThrow();
    expect(() => formatMonths(1.5)).toThrow();
  });
});
