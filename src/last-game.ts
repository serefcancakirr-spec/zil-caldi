// The student's own result of the last game, only in memory: it can still be read after the teacher closes the game, until the page is refreshed.
import type { Result } from './game-data.ts';

let last: { code: string; result: Result } | null = null;
export const keepGame = (code: string, result: Result) => {
  last = { code, result };
};
export const lastGame = () => last;

/** Address of practising one learning outcome (or theme) alone. */
export const practiceLink = (poolId: string, target: string): string => `#/calis/${poolId}/${encodeURIComponent(target)}`;
export const readPractice = (hash: string): { poolId: string; target: string } | undefined => {
  const [, , poolId = '', target = ''] = hash.split('/');
  try {
    return poolId && target ? { poolId, target: decodeURIComponent(target) } : undefined;
  } catch {
    return undefined;
  }
};
