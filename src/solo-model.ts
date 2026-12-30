// Practising alone: pure functions, no storage, no screen. Tested in tests/solo-model.test.ts.
import type { Pool, SeedQuestion } from './game-model.ts';

/** A question the student has got wrong and not yet right since. It is found again by its text. */
export type Mistake = { pool: string; theme: string; key: string };

export const ROUND = 10;
export const keyOf = (q: SeedQuestion): string => [q.prompt, ...q.options].join('\n');
const same = (m: Mistake, pool: string, key: string) => m.pool === pool && m.key === key;

/** Saved text → list; anything unreadable is left out. */
export const parseMistakes = (raw: string | null): Mistake[] => {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((m): m is Mistake => !!m && ['pool', 'theme', 'key'].every((k) => typeof (m as Record<string, unknown>)[k] === 'string'));
  } catch {
    return [];
  }
};

/** Wrong → in the list (once); right → out of it. */
export const afterAnswer = (list: Mistake[], pool: string, q: SeedQuestion, right: boolean): Mistake[] => {
  const rest = list.filter((m) => !same(m, pool, keyOf(q)));
  return right ? rest : [...rest, { pool, theme: q.theme, key: keyOf(q) }];
};

/** Mistakes whose question was corrected or taken out later cannot be asked again: drop them. */
export const stillAsked = (list: Mistake[], poolId: string, pool: Pool): Mistake[] => {
  const known = new Set(pool.questions.map(keyOf));
  return list.filter((m) => m.pool !== poolId || known.has(m.key));
};

/** The oldest mistakes of one subject first, at most one round. */
export const repeatRound = (list: Mistake[], poolId: string, pool: Pool): SeedQuestion[] => {
  const byKey = new Map(pool.questions.map((q) => [keyOf(q), q]));
  return list.filter((m) => m.pool === poolId && byKey.has(m.key)).slice(0, ROUND).map((m) => byKey.get(m.key)!);
};

export type MistakeGroup = { pool: string; themes: string[]; count: number };
export const mistakeGroups = (list: Mistake[]): MistakeGroup[] => {
  const groups = new Map<string, MistakeGroup>();
  for (const m of list) {
    const group = groups.get(m.pool) ?? { pool: m.pool, themes: [], count: 0 };
    if (!group.themes.includes(m.theme)) group.themes.push(m.theme);
    group.count++;
    groups.set(m.pool, group);
  }
  return [...groups.values()];
};
