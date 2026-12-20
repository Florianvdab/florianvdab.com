import { describe, expect, it } from 'vitest';
import { decorOf, seasonOf } from './season';

const on = (month: number) => new Date(Date.UTC(2026, month - 1, 15));

describe('seasonOf', () => {
  it('uses meteorological seasons', () => {
    expect([12, 1, 2].map((m) => seasonOf(on(m)))).toEqual(['winter', 'winter', 'winter']);
    expect([3, 4, 5].map((m) => seasonOf(on(m)))).toEqual(['spring', 'spring', 'spring']);
    expect([6, 7, 8].map((m) => seasonOf(on(m)))).toEqual(['summer', 'summer', 'summer']);
    expect([9, 10, 11].map((m) => seasonOf(on(m)))).toEqual(['autumn', 'autumn', 'autumn']);
  });

  it('switches on the first of the month (UTC)', () => {
    expect(seasonOf(new Date(Date.UTC(2026, 10, 30, 23, 59)))).toBe('autumn');
    expect(seasonOf(new Date(Date.UTC(2026, 11, 1, 0, 0)))).toBe('winter');
  });
});

describe('decorOf', () => {
  const day = (month: number, date: number) => new Date(Date.UTC(2026, month - 1, date));

  it('decorates for Christmas all of December', () => {
    expect(decorOf(day(12, 1))).toBe('christmas');
    expect(decorOf(day(12, 31))).toBe('christmas');
    expect(decorOf(day(1, 1))).toBeNull();
  });

  it('decorates for Halloween from 15 October', () => {
    expect(decorOf(day(10, 14))).toBeNull();
    expect(decorOf(day(10, 15))).toBe('halloween');
    expect(decorOf(day(10, 31))).toBe('halloween');
    expect(decorOf(day(11, 1))).toBeNull();
  });

  it('adds flowers in spring and a fan in summer', () => {
    expect([3, 5].map((m) => decorOf(day(m, 10)))).toEqual(['spring', 'spring']);
    expect([6, 8].map((m) => decorOf(day(m, 10)))).toEqual(['summer', 'summer']);
    expect(decorOf(day(9, 10))).toBeNull();
  });
});
