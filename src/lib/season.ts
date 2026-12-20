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
