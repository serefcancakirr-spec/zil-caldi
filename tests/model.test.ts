import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { byTarget, cleanCode, cleanName, gradeAnswers, hardest, newCode, pickQuestions, pointsFor, prepare, showPoints, standings, targetOf, uniqueName, type PlayQuestion, type Pool } from '../src/game-model.ts';

const dir = new URL('../src/questions/', import.meta.url);
const pools = readdirSync(dir).filter((f) => f !== 'index.json').map((f) => ({ id: f.replace('.json', ''), pool: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Pool }));
const q = (over: Partial<PlayQuestion> = {}): PlayQuestion => ({ type: 'mc', prompt: 'p', options: ['a', 'b', 'c', 'd'], correct: 2, explanation: 'e', theme: 'T', outcome: 'X.9.1.1', ...over });

test('points: 800 for right plus up to 200 for speed, 0 for wrong', () => {
  assert.equal(pointsFor(true, 0, 30000), 1000);
  assert.equal(pointsFor(true, 15000, 30000), 900);
  assert.equal(pointsFor(true, 31400, 30000), 800);
  assert.equal(pointsFor(false, 0, 30000), 0);
});

test('mixing the options keeps the right answer right', () => {
  const seed = { prompt: 'p', options: ['right', 'x', 'y', 'z'], explanation: '', theme: 'T' };
  const places = new Set<number>();
  for (let i = 0; i < 200; i++) {
    const ready = prepare(seed);
    assert.equal(ready.options[ready.correct], 'right');
    places.add(ready.correct);
  }
  assert.equal(places.size, 4);
  assert.deepEqual(prepare({ ...seed, type: 'tf', options: [], correct: 1 }).options, ['Doğru', 'Yanlış']);
});

test('grading counts every option and ignores impossible choices', () => {
  const { graded, counts } = gradeAnswers(q(), { a: { choice: 2, at: 1000 }, b: { choice: 0, at: 1000 }, c: { choice: 9, at: 1000 } }, 1000, 10000);
  assert.deepEqual(counts, [1, 0, 1, 0]);
  assert.deepEqual(graded, { a: { c: 2, p: 1000 }, b: { c: 0, p: 0 } });
});

test('standings: totals over rounds, equal points share a rank', () => {
  const rows = standings({ a: 'Ada', b: 'Bulut', c: 'Can', d: 'Deniz' }, [{ a: { c: 0, p: 900 }, b: { c: 0, p: 1000 } }, undefined, { a: { c: 0, p: 100 }, c: { c: 0, p: 800 } }]);
  assert.deepEqual(rows.map((r) => [r.name, r.total, r.rank]), [['Ada', 1000, 1], ['Bulut', 1000, 1], ['Can', 800, 3], ['Deniz', 0, 4]]);
});

test('results per learning outcome and hardest questions', () => {
  const questions = [q({ prompt: '1' }), q({ prompt: '2', outcome: 'X.9.1.2' }), q({ prompt: '3' })];
  const rounds = [{ a: { c: 2, p: 1 }, b: { c: 2, p: 1 } }, { a: { c: 0, p: 0 }, b: { c: 2, p: 1 } }, { a: { c: 1, p: 0 } }];
  assert.deepEqual(byTarget(questions, rounds).map((r) => [r.outcome, r.right, r.answered]), [['X.9.1.2', 1, 2], ['X.9.1.1', 2, 3]]);
  assert.deepEqual(hardest(questions, rounds).map((h) => h.prompt), ['3', '2']);
});

test('names and codes', () => {
  assert.equal(cleanName('  Ka\u200Bra   Kedi \n'), 'Kara Kedi');
  assert.ok(cleanName('🦊'.repeat(20)).length <= 16);
  assert.equal(uniqueName('ışık', ['Işık']), 'ışık 2');
  assert.equal(uniqueName('Ada', ['Ada', 'Ada 2']), 'Ada 3');
  assert.equal(cleanCode('482 716x9'), '482716');
  assert.match(newCode(() => 0), /^\d{6}$/);
  assert.match(newCode(() => 0.9999999), /^\d{6}$/);
  assert.equal(showPoints(12845), '12 845');
});

test('choosing questions: every chosen outcome once before any comes twice, new ones first', () => {
  const pool = pools.find((p) => p.id === '9-matematik')!.pool;
  const targets = [...new Set(pool.questions.map(targetOf))];
  const picked = pickQuestions(pool, targets, targets.length);
  assert.equal(new Set(picked.map(targetOf)).size, targets.length);
  const one = [targets[0]];
  const all = pool.questions.filter((x) => targetOf(x) === targets[0]);
  assert.equal(pickQuestions(pool, one, 50).length, all.length);
  const played = new Set(all.slice(1).map((x) => x.prompt));
  assert.equal(pickQuestions(pool, one, 1, played)[0].prompt, all[0].prompt);
  assert.equal(pickQuestions(pool, [], 10).length, 0);
});

test('question files: format, themes, and every outcome code belongs to its grade', () => {
  assert.equal(pools.length, 35);
  for (const { id, pool } of pools) {
    const seen = new Set<string>();
    for (const x of pool.questions) {
      const where = `${id}: ${x.prompt.slice(0, 60)}`;
      assert.equal(x.options.length, x.type === 'tf' ? 2 : 4, where);
      assert.equal(new Set(x.options).size, x.options.length, `${where}: same option twice`);
      assert.ok(x.explanation && pool.themes.includes(x.theme), where);
      assert.ok(!seen.has(x.prompt + x.options), `${where}: twice`);
      seen.add(x.prompt + x.options);
      if (x.outcome) {
        assert.ok(pool.outcomes[x.outcome], `${where}: no text for ${x.outcome}`);
        assert.ok(x.outcome.startsWith('TDE') || x.outcome.split('.')[1] === pool.grade, where);
      } else assert.ok(pool.grade === '8' || pool.subject === 'İngilizce', where);
    }
  }
});
