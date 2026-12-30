import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Pool, SeedQuestion } from '../src/game-model.ts';
import { afterAnswer, keyOf, mistakeGroups, parseMistakes, repeatRound, ROUND, stillAsked, type Mistake } from '../src/solo-model.ts';

const q = (n: number, theme = 'T'): SeedQuestion => ({ prompt: `p${n}`, options: ['a', 'b', 'c', 'd'], explanation: 'e', theme });
const pool = (n: number): Pool => ({ grade: '9', subject: 'X', themes: ['T'], outcomes: {}, questions: Array.from({ length: n }, (_, i) => q(i)) });

test('a wrong answer goes into the list once, a right answer takes it out', () => {
  let list = afterAnswer([], '9-x', q(1), false);
  list = afterAnswer(list, '9-x', q(1), false);
  assert.equal(list.length, 1);
  list = afterAnswer(list, '9-y', q(1), false);
  assert.equal(list.length, 2, 'the same text in another subject is another question');
  assert.deepEqual(afterAnswer(list, '9-x', q(1), true).map((m) => m.pool), ['9-y']);
  assert.deepEqual(afterAnswer([], '9-x', q(1), true), []);
});

test('a round of mistakes: the oldest first, at most ten; corrected questions are dropped', () => {
  const list = Array.from({ length: 12 }, (_, i) => i).reduce<Mistake[]>((l, i) => afterAnswer(l, '9-x', q(i), false), []);
  assert.deepEqual(repeatRound(list, '9-x', pool(12)).map((x) => x.prompt), Array.from({ length: ROUND }, (_, i) => `p${i}`));
  assert.equal(stillAsked(list, '9-x', pool(5)).length, 5);
  assert.equal(stillAsked(list, '9-other', pool(0)).length, 12, 'other subjects are not touched');
});

test('unreadable saved data never breaks the page', () => {
  for (const raw of [null, '', '{', '{}', 'null', '[null, 3, {"pool": 1}]']) assert.deepEqual(parseMistakes(raw), []);
  const list = afterAnswer([], '9-x', q(1), false);
  assert.deepEqual(parseMistakes(JSON.stringify(list)), list);
});

test('groups per subject with their topics', () => {
  const list = [q(1, 'A'), q(2, 'B'), q(3, 'A')].reduce<Mistake[]>((l, x) => afterAnswer(l, '9-x', x, false), afterAnswer([], '8-y', q(1), false));
  assert.deepEqual(mistakeGroups(list), [{ pool: '8-y', themes: ['T'], count: 1 }, { pool: '9-x', themes: ['A', 'B'], count: 3 }]);
});

test('every question of a subject can be told apart', () => {
  const dir = new URL('../src/questions/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f !== 'index.json')) {
    const { questions } = JSON.parse(readFileSync(new URL(file, dir), 'utf8')) as Pool;
    assert.equal(new Set(questions.map(keyOf)).size, questions.length, file);
  }
});
