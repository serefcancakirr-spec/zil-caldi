// What is kept in the database under games/<code>. Everything is deleted when the teacher closes the game.
export type Phase = 'lobby' | 'question' | 'closed' | 'reveal' | 'ranking' | 'end';
export type TopRow = { name: string; total: number; rank: number };
export type GameState = {
  phase: Phase;
  index: number;
  count: number;
  title: string;
  question?: { type: 'mc' | 'tf'; prompt: string; options: string[]; label: string };
  startedAt?: number;
  durationMs?: number;
  /** Only from 'reveal' on. */
  correct?: number;
  counts?: number[];
  explanation?: string;
  /** Best five in 'ranking', best three in 'end'. */
  top?: TopRow[];
};
export type Result = { name: string; total?: number; rank?: number; of?: number; last?: { index: number; answered: boolean; right: boolean; points: number } };
export type Live = { players: number; answered: number };
