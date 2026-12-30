// The question files are loaded only when the teacher chooses a subject.
import type { FunQuestion, Pool } from './game-model.ts';
import index from './questions/index.json';

export const POOLS = index;
export const GRADES = [...new Set(index.map((row) => row.grade))];
const files = import.meta.glob<{ default: Pool }>(['./questions/*.json', '!./questions/index.json']);
export const loadPool = async (id: string): Promise<Pool> => (await files[`./questions/${id}.json`]()).default;
export const loadFun = async (): Promise<FunQuestion[]> => (await import('./fun.json')).default as FunQuestion[];

// Which questions this device has already used, so that the next game or practice brings new ones. Only on this device.
const GAMES = 'zil-caldi:played:v1';
export const FUN = 'zil-caldi:fun:v1';
export const SOLO = 'zil-caldi:solo:v1';
export const readPlayed = (key = GAMES): Set<string> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
};
export const addPlayed = (prompts: string[], key = GAMES): void => {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set([...readPlayed(key), ...prompts])].slice(-3000)));
  } catch {
    // Not important: a question may come again.
  }
};
