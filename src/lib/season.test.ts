import { describe, expect, it } from 'vitest';
import { seasonOf } from './season';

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
