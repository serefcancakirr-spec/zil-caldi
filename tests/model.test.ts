import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseOwn } from '../scripts/own-questions.ts';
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

test('own questions for grades 10 and 11: 3 multiple choice + 1 true/false per first-term outcome, 10 per theme, short, no look-alikes', () => {
  const range = (code: string, n: number) => Array.from({ length: n }, (_, i) => `${code}.${i + 1}`);
  const TERM1: Record<string, string[]> = {
    '10-matematik': [...range('MAT.10.1', 4), ...range('MAT.10.2', 2), ...range('MAT.10.3', 3), ...range('MAT.10.4', 3)],
    '10-fizik': [...range('FİZ.10.1', 3), ...range('FİZ.10.2', 5), ...range('FİZ.10.3', 2)],
    '10-kimya': [...range('KİM.10.1', 11), 'KİM.10.2.1'],
    '10-biyoloji': range('BİY.10.1', 10),
    '10-tarih': [...range('TAR.10.1', 4), ...range('TAR.10.2', 3)],
    '10-cografya': ['COĞ.10.1.1', ...range('COĞ.10.2', 2), ...range('COĞ.10.3', 5), ...range('COĞ.10.4', 2)],
    '10-felsefe': ['FEL.10.1.1', ...range('FEL.10.2', 2), 'FEL.10.3.1', 'FEL.10.4.1'],
    '10-din': [...range('DKAB.10.1', 3), ...range('DKAB.10.2', 3), ...range('DKAB.10.3', 4)],
    '11-matematik': [...range('MAT.11.1', 2), ...range('MAT.11.2', 5), 'MAT.11.3.1'],
    '11-fizik': [...range('FİZ.11.1', 10), ...range('FİZ.11.2', 4)],
    '11-kimya': [...range('KİM.11.1', 8), ...range('KİM.11.2', 5)],
    '11-biyoloji': range('BİY.11.1', 11),
    '11-tarih': [...range('TAR.11.1', 4), ...range('TAR.11.2', 2)],
    '11-cografya': ['COĞ.11.1.1', 'COĞ.11.2.1', ...range('COĞ.11.3', 2), ...range('COĞ.11.4', 2), ...range('COĞ.11.5', 3)],
    '11-felsefe': [...range('FEL.11.1', 2), ...range('FEL.11.2', 2), ...range('FEL.11.3', 2)],
    '11-din': [...range('DKAB.11.1', 3), ...range('DKAB.11.2', 4), ...range('DKAB.11.3', 4)],
  };
  const PER_THEME: Record<string, number> = { '10-edebiyat': 2, '11-edebiyat': 2, '10-ingilizce': 4, '11-ingilizce': 5 };
  const words = (x: { prompt: string; options: string[]; type?: string }) =>
    new Set(`${x.prompt} ${x.type === 'tf' ? '' : x.options.join(' ')}`.toLocaleLowerCase('tr').match(/[\p{L}\p{N}]+/gu) ?? []);
  let total = 0;
  for (const id of [...Object.keys(TERM1), ...Object.keys(PER_THEME)]) {
    const pool = pools.find((p) => p.id === id)!.pool;
    const own = parseOwn(readFileSync(new URL(`../scripts/own/${id}.txt`, import.meta.url), 'utf8'), (code) => pool.questions.find((q) => q.outcome === code)?.theme);
    total += own.length;
    if (TERM1[id]) {
      assert.deepEqual([...new Set(own.map((q) => q.outcome))], TERM1[id], id);
      for (const code of TERM1[id]) {
        const mine = own.filter((q) => q.outcome === code);
        assert.deepEqual([mine.length, mine.filter((q) => q.type === 'tf').length], [4, 1], code);
      }
    } else {
      const themes = [...new Set(own.map((q) => q.theme))];
      assert.equal(themes.length, PER_THEME[id], id);
      for (const t of themes) assert.equal(own.filter((q) => q.theme === t).length, 10, `${id} ${t}`);
    }
    const tf = own.filter((q) => q.type === 'tf');
    const yes = tf.filter((q) => q.correct === 0).length / tf.length;
    assert.ok(yes >= 0.3 && yes <= 0.7, `${id}: ${yes} true`);
    const all = pool.questions.map((q) => ({ q, set: words(q) }));
    for (const q of own) {
      const where = `${id}: ${q.prompt.slice(0, 60)}`;
      assert.equal(pool.questions.filter((x) => x.prompt === q.prompt && x.explanation === q.explanation).length, 1, `${where}: not in the file`);
      assert.ok(q.prompt.length <= 320 && q.options.every((o) => o.length <= 90) && q.explanation.length <= 420, `${where}: long`);
      assert.doesNotMatch(q.explanation, /(^|\s)[A-D] (şıkkı|seçeneği)/, where);
      const set = words(q);
      for (const other of all) {
        if (other.q.prompt === q.prompt && other.q.explanation === q.explanation) continue;
        const same = [...set].filter((w) => other.set.has(w)).length;
        assert.ok(same / (set.size + other.set.size - same) < 0.7, `${where} looks like ${other.q.prompt.slice(0, 60)}`);
      }
    }
  }
  assert.equal(total, 746);
});
