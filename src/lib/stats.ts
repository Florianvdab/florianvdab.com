import type { Locale, Localized } from '../i18n/locales';
import { tr, type Skill } from '../i18n/ui';
import { currentYearMonth, monthIndex } from './duration';

interface Job {
  start: string;
  end: string | null;
  skills: string[];
}

/** The display name of a skill in `locale`. */
export function skillName(skill: Skill, locale: Locale): string {
  if (typeof skill === 'object' && 'match' in skill) return tr(skill.name, locale);
  return tr(skill as string | Localized, locale);
}

/** The names a skill goes by in the experience collection (its English name unless `match` says). */
export function skillAliases(skill: Skill): string[] {
  if (typeof skill === 'string') return [skill];
  if ('match' in skill) return skill.match;
  return [skill.en];
}

/**
 * Months of experience with a skill: every month of every job whose `skills` list one of `aliases`
 * (case-insensitive), counting both the start and end month. Overlapping jobs count once.
 * `null` when no job lists it (the Stats panel shows "self-taught" instead of a bar).
 */
export function skillMonths(aliases: string[], jobs: Job[], now: Date = new Date()): number | null {
  const wanted = new Set(aliases.map((a) => a.toLowerCase()));
  const months = new Set<number>();
  for (const job of jobs) {
    if (!job.skills.some((s) => wanted.has(s.toLowerCase()))) continue;
    const last = monthIndex(job.end ?? currentYearMonth(now));
    for (let m = monthIndex(job.start); m <= last; m++) months.add(m);
  }
  return months.size || null;
}

export interface SkillStat {
  name: string;
  months: number | null;
}

/** A group's skills with their months, most experience first, self-taught ones last (in data order). */
export function groupStats(skills: Skill[], jobs: Job[], locale: Locale, now?: Date): SkillStat[] {
  return skills
    .map((skill) => ({
      name: skillName(skill, locale),
      months: skillMonths(skillAliases(skill), jobs, now),
    }))
    .map((stat, order) => ({ ...stat, order }))
    .sort((a, b) => (b.months ?? -1) - (a.months ?? -1) || a.order - b.order)
    .map(({ name, months }) => ({ name, months }));
}
