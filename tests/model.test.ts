import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseOwn } from '../scripts/own-questions.ts';
import { byTarget, nextTeam, teamStandings, ownTargets, cleanCode, cleanName, gradeAnswers, hardest, LEVELS, levelFor, newCode, MIXED, pickFun, pickQuestions, placeOf, pointsFor, prepare, showPoints, standings, targetOf, uniqueName, withFun, type FunQuestion, type PlayQuestion, type Pool } from '../src/game-model.ts';

const dir = new URL('../src/questions/', import.meta.url);
const pools = readdirSync(dir).filter((f) => f !== 'index.json').map((f) => ({ id: f.replace('.json', ''), pool: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Pool }));
const q = (over: Partial<PlayQuestion> = {}): PlayQuestion => ({ type: 'mc', prompt: 'p', options: ['a', 'b', 'c', 'd'], correct: 2, explanation: 'e', theme: 'T', outcome: 'X.9.1.1', ...over });

test('equal points: the faster one is ahead, a full tie shares the rank', () => {
  const rows = standings({ a: 'Ada', b: 'Bulut', c: 'Can', d: 'Deniz' }, [{ a: { c: 0, p: 20, t: 2000 }, b: { c: 0, p: 20, t: 900 }, c: { c: 1, p: 0 }, d: { c: 1, p: 0 } }]);
  assert.deepEqual(rows.map((r) => [r.name, r.rank]), [['Bulut', 1], ['Ada', 2], ['Can', 3], ['Deniz', 3]]);
});

test('points: 16 for right plus up to 4 for speed, 0 for wrong', () => {
  assert.equal(pointsFor(true, 0, 30000), 20);
  assert.equal(pointsFor(true, 15000, 30000), 18);
  assert.equal(pointsFor(true, 31400, 30000), 16);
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
  const tf = { ...seed, type: 'tf' as const, options: [], correct: 1 };
  assert.deepEqual(prepare(tf, '9-fizik').options, ['Doğru', 'Yanlış']);
  assert.deepEqual([prepare(tf, '7-ingilizce').options, prepare(tf, '7-ingilizce').correct], [['True', 'False'], 1]);
  assert.deepEqual(prepare({ ...tf, fun: true }, '7-ingilizce').options, ['Doğru', 'Yanlış'], 'a fun question is in Turkish');
});

test('grading counts every option and ignores impossible choices', () => {
  const { graded, counts } = gradeAnswers(q(), { a: { choice: 2, at: 1000 }, b: { choice: 0, at: 1000 }, c: { choice: 9, at: 1000 } }, 1000, 10000);
  assert.deepEqual(counts, [1, 0, 1, 0]);
  assert.deepEqual(graded, { a: { c: 2, p: 20, t: 0 }, b: { c: 0, p: 0 } });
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
  // The student's own result: no answer is not right, a fun question and a question that was not asked are left out.
  const asked = [q({}), q({ outcome: 'X.9.1.2' }), q({}), q({ fun: true, outcome: 'F' }), q({ outcome: 'X.9.1.3' })];
  assert.deepEqual(ownTargets(asked, [{ a: { c: 2, p: 18 } }, { a: { c: 1, p: 0 } }, {}, { a: { c: 2, p: 0 } }], 'a'), [
    { target: 'T|X.9.1.2', right: 0, of: 1 },
    { target: 'T|X.9.1.1', right: 1, of: 2 },
  ]);
});

test('teams: equal in size, points are the average, a full tie shares the rank', () => {
  const teamOf: Record<string, number> = {};
  for (const uid of 'abcdefghij') teamOf[uid] = nextTeam(teamOf, 4);
  assert.deepEqual([0, 1, 2, 3].map((t) => Object.values(teamOf).filter((x) => x === t).length), [3, 3, 2, 2]);
  delete teamOf.c; // someone leaves team 2: the next one goes there
  assert.equal(nextTeam(teamOf, 4), 2);
  const rows = [{ uid: 'a', total: 20 }, { uid: 'b', total: 19 }, { uid: 'c', total: 0 }, { uid: 'd', total: 10 }];
  assert.deepEqual(teamStandings(rows, { a: 0, b: 1, c: 1, d: 2 }, 4), [{ team: 0, points: 20, rank: 1 }, { team: 2, points: 10, rank: 2 }, { team: 1, points: 9.5, rank: 3 }]);
  assert.deepEqual(teamStandings(rows.slice(0, 2).map((r) => ({ ...r, total: 7 })), { a: 0, b: 1 }, 2).map((r) => r.rank), [1, 1]);
  assert.deepEqual(teamStandings(rows, {}, 0), []);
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
  assert.equal(pools.length, 53);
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
      } else assert.ok(pool.grade === '8' || id === '5-turkce' || id === '6-turkce' || id === '7-turkce' || pool.subject === 'İngilizce', where);
    }
  }
});

test('own questions for grades 5 to 11: 3 multiple choice + 1 true/false per outcome, 10 per theme, short, no look-alikes', () => {
  const PER_OUTCOME = ['10', '11'].flatMap((g) => ['matematik', 'fizik', 'kimya', 'biyoloji', 'cografya', 'din'].map((x) => `${g}-${x}`)).concat('5-matematik', '5-fen', '5-sosyal', '5-din', '6-matematik', '6-fen', '6-sosyal', '6-din', '7-matematik', '7-fen', '7-sosyal', '7-din');
  const PER_THEME: Record<string, number> = { '5-turkce': 10, '5-ingilizce': 8, '6-turkce': 10, '6-ingilizce': 8, '7-turkce': 10, '7-ingilizce': 10, '10-ingilizce': 8, '11-ingilizce': 10 };
  const words = (x: { prompt: string; options: string[]; type?: string }) =>
    new Set(`${x.prompt} ${x.type === 'tf' ? '' : x.options.join(' ')}`.toLocaleLowerCase('tr').match(/[\p{L}\p{N}]+/gu) ?? []);
  let total = 0;
  // Grade 9: fills up the site's questions to 6 or more per outcome; grades 10-11 Felsefe and Tarih 8 or more (Edebiyat 25 per theme); grade 8 Din, İnkılap, Fen and Paragraf 30 per unit.
  const FILLED = ['matematik', 'fizik', 'kimya', 'biyoloji', 'edebiyat', 'tarih', 'cografya', 'din'].map((x) => `9-${x}`).concat(['10', '11'].flatMap((g) => ['edebiyat', 'felsefe', 'tarih'].map((x) => `${g}-${x}`)), '8-din', '8-inkilap', '8-fen', '8-turkce', '8-matematik');
  for (const id of [...PER_OUTCOME, ...Object.keys(PER_THEME), ...FILLED]) {
    const pool = pools.find((p) => p.id === id)!.pool;
    const own = parseOwn(readFileSync(new URL(`../scripts/own/${id}.txt`, import.meta.url), 'utf8'), (code) => pool.questions.find((q) => q.outcome === code)?.theme);
    total += own.length;
    if (FILLED.includes(id)) {
      if (id.startsWith('8-')) for (const t of id === '8-turkce' ? ['Paragraf'] : id === '8-matematik' ? [] : pool.themes) assert.equal(pool.questions.filter((q) => q.theme === t && !q.pic).length, 30, `${id} ${t}`);
      else if (id.endsWith('-edebiyat')) for (const t of pool.themes) assert.ok(pool.questions.filter((q) => q.theme === t).length >= 25, t), assert.ok(pool.questions.filter((q) => q.theme === t).every((q) => pool.questions.filter((x) => targetOf(x) === targetOf(q)).length >= 4), `${id} ${t}: fewer than 4 for an outcome`);
      else for (const code of Object.keys(pool.outcomes)) assert.ok(pool.questions.filter((q) => q.outcome === code).length >= (id.startsWith('9-') ? 6 : 8), code);
    } else if (!PER_THEME[id]) {
      const codes = Object.keys(pool.outcomes);
      assert.deepEqual([...new Set(own.map((q) => q.outcome))], codes, id);
      for (const code of codes) {
        const mine = own.filter((q) => q.outcome === code && !q.pic); // the drawings come on top
        assert.deepEqual([mine.length, mine.filter((q) => q.type === 'tf').length], [4, 1], code);
      }
    } else {
      const themes = [...new Set(own.map((q) => q.theme))];
      assert.equal(themes.length, PER_THEME[id], id);
      for (const t of themes) assert.equal(own.filter((q) => q.theme === t).length, 10, `${id} ${t}`);
    }
    const tf = own.filter((q) => q.type === 'tf');
    const yes = tf.filter((q) => q.correct === 0).length / tf.length;
    assert.ok(tf.length === 0 || (yes >= 0.3 && yes <= 0.7), `${id}: ${yes} true`);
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
  assert.equal(total, 4424);
  // The right answer must not give itself away by being the longest one (grades 8-11).
  for (const { id, pool } of pools.filter((p) => ['8', '9', '10', '11'].includes(p.pool.grade))) {
    const mc = pool.questions.filter((q) => q.type !== 'tf');
    const longest = mc.filter((q) => q.options.slice(1).every((o) => o.length < q.options[0].length)).length / mc.length;
    assert.ok(longest <= 0.3, `${id}: the right answer is the longest in ${longest}`);
  }
  // Every official grade 5, 6 and 7 outcome is covered, and no explanation points at an option by its place (options are mixed).
  for (const [grade, count] of [['5', 87], ['6', 96], ['7', 99]] as const) {
    const official = JSON.parse(readFileSync(new URL(`../scripts/own/outcomes-${grade}.json`, import.meta.url), 'utf8')) as Record<string, [string, string]>;
    const mine = pools.filter((p) => p.pool.grade === grade);
    assert.deepEqual(mine.flatMap((p) => Object.keys(p.pool.outcomes)).sort(), Object.keys(official).sort());
    assert.equal(Object.keys(official).length, count);
    for (const { id, pool } of mine) for (const x of pool.questions) assert.doesNotMatch(x.explanation, /(birinci|ikinci|üçüncü|dördüncü|ilk|son) (seçenek|şık)/i, id);
  }
});

test('questions with a drawing: 60 in each of the grades 5 to 11, each with its own drawing and a description, no drawing left over', () => {
  const drawn = pools.flatMap(({ id, pool }) => pool.questions.filter((q) => q.pic).map((q) => ({ id, q, pool })));
  const count = (id: string) => drawn.filter((x) => x.id === id).length;
  assert.deepEqual([count('9-matematik'), count('9-fizik'), count('9-cografya'), count('9-biyoloji')], [20, 15, 15, 10]);
  for (const g of [10, 11]) assert.deepEqual(['matematik', 'fizik', 'kimya', 'biyoloji', 'cografya'].map((s) => count(`${g}-${s}`)), [15, 15, 10, 10, 10]);
  assert.deepEqual(['matematik', 'fen', 'inkilap'].map((s) => count(`8-${s}`)), [25, 25, 10]);
  for (const g of [5, 6, 7]) assert.deepEqual(['matematik', 'fen', 'sosyal'].map((s) => count(`${g}-${s}`)), [25, 25, 10]);
  assert.equal(drawn.length, 420);
  const files = readdirSync(new URL('../src/pictures/', import.meta.url)).map((f) => f.replace('.svg', '')).sort();
  assert.deepEqual(drawn.map(({ q }) => q.pic!.name).sort(), files);
  for (const { q, pool } of drawn) {
    // The app knows a question by its text, so a text may not come back with another drawing.
    assert.equal(pool.questions.filter((x) => x.prompt === q.prompt).length, 1, q.prompt);
    assert.ok(q.pic!.alt.length >= 20 && q.pic!.alt.length <= 200, q.prompt);
    const svg = readFileSync(new URL(`../src/pictures/${q.pic!.name}.svg`, import.meta.url), 'utf8');
    assert.doesNotMatch(svg, /NaN|undefined|<script|href/, q.pic!.name);
    assert.deepEqual(prepare(q).pic, q.pic);
  }
});

test('fun questions: 6 topics × 40 (13 easy, 14 medium, 13 hard), half of them current, safe format, up to date', () => {
  const fun = JSON.parse(readFileSync(new URL('../src/fun.json', import.meta.url), 'utf8')) as FunQuestion[];
  assert.equal(fun.length, 240);
  assert.equal(new Set(fun.map((q) => q.prompt)).size, 240);
  const topics = [...new Set(fun.map((q) => q.theme))];
  assert.equal(topics.length, 6);
  for (const t of topics) for (const level of LEVELS) {
    const mine = fun.filter((q) => q.theme === t && q.level === level);
    assert.equal(mine.length, level === 'Orta' ? 14 : 13, `${t} ${level}`);
    const tf = mine.filter((q) => q.type === 'tf');
    assert.ok(tf.length <= 4 && new Set(tf.map((q) => q.correct)).size === 2, `${t} ${level}: a true and a false sentence`);
  }
  const files = readdirSync(new URL('../scripts/fun/', import.meta.url)).sort();
  assert.deepEqual(files.flatMap((f) => parseOwn(readFileSync(new URL(`../scripts/fun/${f}`, import.meta.url), 'utf8'), () => undefined).map((q) => [q.theme, q.prompt, q.options, q.explanation])), fun.map((q) => [q.level, q.prompt, q.options, q.explanation]), 'run node scripts/make-fun.ts');
  const mc = fun.filter((q) => q.type !== 'tf');
  for (const q of mc) assert.equal(new Set(q.options).size, 4, q.prompt);
  assert.ok(mc.filter((q) => q.options.slice(1).every((o) => o.length < q.options[0].length)).length / mc.length < 0.35, 'the right answer is too often the longest');
  for (const q of fun) assert.ok(q.prompt.length <= 320 && q.options.every((o) => o.length <= 90) && q.explanation.length <= 420, q.prompt);
});

test('fun questions in a game: after every fifth lesson question, by level, new ones first, no points, not in the results', () => {
  const fun = JSON.parse(readFileSync(new URL('../src/fun.json', import.meta.url), 'utf8')) as FunQuestion[];
  assert.deepEqual(['5', '6', '7', '8', '9', '11'].map(levelFor), ['Kolay', 'Kolay', 'Orta', 'Orta', 'Zor', 'Zor']);
  const lesson = pools.find((p) => p.id === '5-fen')!.pool.questions;
  for (const [n, breaks] of [[4, 0], [5, 1], [10, 2], [12, 2], [20, 4]]) {
    const all = withFun(lesson.slice(0, n), fun, 'Kolay');
    assert.deepEqual(all.flatMap((q, i) => (q.fun ? [i] : [])), Array.from({ length: breaks }, (_, i) => 6 * i + 5));
    assert.deepEqual(all.filter((q) => !q.fun), lesson.slice(0, n));
    const mine = all.filter((q) => q.fun);
    assert.equal(new Set(mine.map((q) => q.theme)).size, breaks, 'each from another topic');
    for (const q of mine) assert.equal(fun.find((f) => f.prompt === q.prompt)!.level, 'Kolay');
  }
  const old = new Set(fun.filter((q) => q.level === 'Zor').map((q) => q.prompt).filter((_, i) => i % 10 !== 3));
  for (const q of withFun(lesson.slice(0, 20), fun, 'Zor', old).filter((x) => x.fun)) assert.ok(!old.has(q.prompt));
  const played = withFun(lesson.slice(0, 5), fun, 'Orta').map((q) => prepare(q));
  assert.deepEqual(placeOf(played, 4), { no: 5, total: 5, fun: false });
  assert.deepEqual(placeOf(played, 5), { no: 5, total: 5, fun: true });
  const last = played[5], wrong = last.correct === 0 ? 1 : 0;
  const { graded } = gradeAnswers(last, { a: { choice: last.correct, at: 1 }, b: { choice: wrong, at: 1 } }, 0, 1000);
  assert.deepEqual([graded.a.p, graded.b.p], [0, 0]);
  const rounds = [undefined, undefined, undefined, undefined, undefined, graded];
  assert.deepEqual(hardest(played, rounds), []);
  assert.deepEqual(byTarget(played, rounds), []);
});

test('a whole game of fun questions: chosen topics, easy to hard when mixed, with points', () => {
  const fun = JSON.parse(readFileSync(new URL('../src/fun.json', import.meta.url), 'utf8')) as FunQuestion[];
  const levelOf = (prompt: string) => fun.find((q) => q.prompt === prompt)!.level;
  const topics = [...new Set(fun.map((q) => q.theme))];
  for (const [count, shares] of [[5, [2, 2, 1]], [10, [4, 3, 3]], [15, [5, 5, 5]], [20, [7, 7, 6]]] as const)
    for (const some of [topics, topics.slice(0, 1)]) {
      const game = pickFun(fun, some, MIXED, count);
      assert.deepEqual(game.map((q) => levelOf(q.prompt)), LEVELS.flatMap((l, i) => Array(shares[i]).fill(l)));
      assert.ok(game.every((q) => some.includes(q.theme) && !q.fun && !('level' in q)));
      assert.equal(new Set(game.map((q) => q.prompt)).size, count);
    }
  assert.equal(new Set(pickFun(fun, topics, 'Zor', 6).map((q) => q.theme)).size, 6);
  assert.equal(pickFun(fun, topics.slice(0, 1), 'Zor', 20).length, 13);
  const old = new Set(fun.filter((_, i) => i % 2 === 0).map((q) => q.prompt));
  assert.ok(pickFun(fun, topics, MIXED, 20, old).every((q) => !old.has(q.prompt)));
  assert.deepEqual(pickFun(fun, [], MIXED, 5), []);
});
