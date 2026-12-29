// The question files are loaded only when the teacher chooses a subject.
import type { Pool } from './game-model.ts';
import index from './questions/index.json';

export const POOLS = index;
export const GRADES = [...new Set(index.map((row) => row.grade))];
const files = import.meta.glob<{ default: Pool }>(['./questions/*.json', '!./questions/index.json']);
export const loadPool = async (id: string): Promise<Pool> => (await files[`./questions/${id}.json`]()).default;

// Which questions this tablet has already used, so that the next game brings new ones. Only on this tablet.
const KEY = 'zil-caldi:played:v1';
export const readPlayed = (): Set<string> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
};
export const addPlayed = (prompts: string[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...readPlayed(), ...prompts])].slice(-3000)));
  } catch {
    // Not important: a question may come again.
  }
};
