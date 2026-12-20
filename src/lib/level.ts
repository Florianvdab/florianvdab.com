import { currentYearMonth, monthIndex } from './duration';

export interface CharacterLevel {
  /** Full years since the first job started. */
  level: number;
  /** Months into the current level, 0–11. */
  monthsIntoLevel: number;
  /** Months until the next work anniversary, 1–12. */
  monthsToNext: number;
  /** Progress to the next level, 0 ≤ x < 1 (for the XP bar). */
  progress: number;
}

/**
 * The character's level: full years since `firstStart` (`YYYY-MM`), counted in whole months at
 * build time, so it only moves on a rebuild (the nightly one keeps it current).
 */
export function characterLevel(firstStart: string, now: Date = new Date()): CharacterLevel {
  const months = monthIndex(currentYearMonth(now)) - monthIndex(firstStart);
  if (months < 0) throw new Error(`First job (${firstStart}) starts in the future`);
  const monthsIntoLevel = months % 12;
  return {
    level: Math.floor(months / 12),
    monthsIntoLevel,
    monthsToNext: 12 - monthsIntoLevel,
    progress: monthsIntoLevel / 12,
  };
}

/** The earliest `start` of a list of jobs. */
export function firstStart(jobs: { start: string }[]): string {
  if (!jobs.length) throw new Error('No jobs');
  return jobs.reduce((first, job) =>
    monthIndex(job.start) < monthIndex(first.start) ? job : first,
  ).start;
}
