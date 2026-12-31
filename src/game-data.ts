// What is kept in the database under games/<code>. Everything is deleted when the teacher closes the game.
import type { Pic, TeamRow } from './game-model.ts';

export type Phase = 'lobby' | 'question' | 'closed' | 'reveal' | 'ranking' | 'end';
export type TopRow = { name: string; total: number; rank: number };
export type GameState = {
  phase: Phase;
  index: number;
  count: number;
  /** Place among the lesson questions, and whether this is (or the next one will be) a fun question. */
  no?: number;
  total?: number;
  fun?: boolean;
  nextFun?: boolean;
  title: string;
  question?: { type: 'mc' | 'tf'; prompt: string; options: string[]; label: string; own?: boolean; pic?: Pic; photo?: boolean };
  startedAt?: number;
  durationMs?: number;
  /** Only from 'reveal' on. */
  correct?: number;
  counts?: number[];
  explanation?: string;
  /** Team race: how many teams, and their places in 'ranking' and 'end'. */
  teams?: number;
  teamRows?: TeamRow[];
  /** Best five in 'ranking', best three in 'end'. */
  top?: TopRow[];
};
/** One learning outcome (or theme) at the end of a game: the student's own answers and, without names, the class. */
export type OwnTarget = { own?: boolean; target: string; name: string; text: string; right: number; of: number; classRight: number; classAnswered: number };
export type Result = { name: string; total?: number; rank?: number; of?: number; team?: number; teamRank?: number; teamsOf?: number; teamPoints?: number; poolId?: string; targets?: OwnTarget[]; last?: { index: number; answered: boolean; right: boolean; points: number } };
export type Live = { players: number; answered: number };
export const numberText = (s: GameState): string => (s.fun ? 'Eğlence molası · puan yok' : `Soru ${s.no ?? s.index + 1} / ${s.total ?? s.count}`);
