import { describe, expect, it } from 'vitest';
import {
  experienceMonths,
  groupStats,
  rarityOf,
  skillAliases,
  skillMonths,
  skillName,
} from './stats';

const now = new Date(Date.UTC(2026, 11, 20)); // Dec 2026
const jobs = [
  { start: '2021-08', end: '2023-08', skills: ['Java', 'Flutter', 'Dart'] }, // 25 months
  { start: '2023-09', end: '2025-05', skills: ['Java', 'Android'] }, // 21 months
  { start: '2025-06', end: null, skills: ['java', 'Nuxt'] }, // 19 months until Dec 2026
];

describe('skillMonths', () => {
  it('sums the months of every job that lists the skill', () => {
    expect(skillMonths(['Java'], jobs, now)).toBe(25 + 21 + 19);
  });

  it('matches case-insensitively and through aliases', () => {
    expect(skillMonths(['Nuxt'], jobs, now)).toBe(19);
    expect(skillMonths(['Flutter', 'Dart'], jobs, now)).toBe(25);
  });

  it('counts overlapping jobs once', () => {
    const overlap = [
      { start: '2024-01', end: '2024-06', skills: ['Go'] },
      { start: '2024-04', end: '2024-09', skills: ['Go'] },
    ];
    expect(skillMonths(['Go'], overlap, now)).toBe(9);
  });

  it('is null when no job lists the skill', () => {
    expect(skillMonths(['Vue'], jobs, now)).toBeNull();
  });
});

describe('skills', () => {
  it('names and aliases plain, translated and matched skills', () => {
    expect(skillName('Java', 'nl')).toBe('Java');
    expect(skillName({ en: 'Linux/home server', nl: 'Linux/homelab' }, 'nl')).toBe('Linux/homelab');
    expect(skillName({ name: 'Flutter (Dart)', match: ['Flutter'] }, 'en')).toBe('Flutter (Dart)');
    expect(skillAliases({ en: 'Multi-agent workflows', nl: 'x' })).toEqual([
      'Multi-agent workflows',
    ]);
    expect(skillAliases({ name: 'Flutter (Dart)', match: ['Flutter', 'Dart'] })).toEqual([
      'Flutter',
      'Dart',
    ]);
  });

  it('orders a group by experience, self-taught last in data order', () => {
    const skills = ['Vue', 'Nuxt', 'React', 'Java'];
    expect(groupStats(skills, jobs, 'en', now)).toEqual([
      { name: 'Java', months: 65 },
      { name: 'Nuxt', months: 19 },
      { name: 'Vue', months: null },
      { name: 'React', months: null },
    ]);
  });
});

describe('experienceMonths', () => {
  it('counts every month with a job once, gaps excluded', () => {
    const jobs = [
      { start: '2021-02', end: '2021-05', skills: [] },
      { start: '2021-08', end: '2021-10', skills: [] },
      { start: '2021-09', end: '2021-12', skills: [] },
    ];
    expect(experienceMonths(jobs)).toBe(4 + 5);
  });

  it('runs an open job up to now', () => {
    const jobs = [{ start: '2026-01', end: null, skills: [] }];
    expect(experienceMonths(jobs, new Date(Date.UTC(2026, 2, 15)))).toBe(3);
  });
});

describe('rarityOf', () => {
  it('maps months of experience to a rarity', () => {
    expect([1, 11, 12, 23, 24, 47, 48, 70].map(rarityOf)).toEqual([
      'common',
      'common',
      'magic',
      'magic',
      'rare',
      'rare',
      'legendary',
      'legendary',
    ]);
  });

  it('has no rarity for self-taught skills', () => {
    expect(rarityOf(null)).toBeNull();
  });
});
