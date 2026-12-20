export const seasons = ['winter', 'spring', 'summer', 'autumn'] as const;
export type Season = (typeof seasons)[number];

/**
 * The meteorological season in Belgium (northern hemisphere) for a date, in UTC: winter is
 * December–February, spring March–May, summer June–August, autumn September–November.
 * Decided at build time; the nightly rebuild keeps the window's weather current.
 */
export function seasonOf(date: Date = new Date()): Season {
  const month = date.getUTCMonth(); // 0 = January
  return seasons[Math.floor(((month + 1) % 12) / 3)]!;
}

export type Decor = 'christmas' | 'halloween' | 'spring' | 'summer' | null;

/**
 * The room's decorations for a date (UTC), decided at build time like the weather: Christmas all
 * of December, Halloween from 15 to 31 October, flowers in spring, a fan in summer, else none.
 */
export function decorOf(date: Date = new Date()): Decor {
  const month = date.getUTCMonth() + 1;
  if (month === 12) return 'christmas';
  if (month === 10 && date.getUTCDate() >= 15) return 'halloween';
  const season = seasonOf(date);
  return season === 'spring' || season === 'summer' ? season : null;
}
