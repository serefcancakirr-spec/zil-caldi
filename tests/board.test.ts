// The board with the longest questions of every file.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crowd, fits, open } from './browser.ts';
import { admin, connect } from './virtual.ts';

test('every question fits on the board, also the longest ones', { timeout: 180000 }, async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const dir = new globalThis.URL('../src/questions/', import.meta.url);
  const host = await connect('fits');
  crowd.push(host);
  await admin('games/555555', { meta: { hostUid: host.uid }, state: { phase: 'lobby', index: -1, count: 1, title: 't' } });
  const board = await open('tahta/555555', 1280, 720);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  type Q = { type?: string; prompt: string; options: string[]; explanation: string };
  const all = readdirSync(dir).filter((f) => f !== 'index.json').flatMap((f) => (JSON.parse(readFileSync(new globalThis.URL(f, dir), 'utf8')).questions as Q[]).map((q) => ({ f, q })));
  const size = (q: Q) => q.prompt.length + 40 * (q.prompt.split('\n').length - 1) + 4 * Math.max(...q.options.map((o) => o.length));
  const pick = [...all.sort((a, b) => size(b.q) - size(a.q)).slice(0, 60), ...[...all].sort((a, b) => b.q.explanation.length - a.q.explanation.length).slice(0, 15), ...all.filter(({ q }) => q.type === 'tf')];
  const bad: string[] = [];
  let index = 0;
  for (const { f, q } of pick) {
    for (const phase of ['question', 'reveal']) {
      const label = `${++index}`;
      await admin('games/555555/state', { phase, index, count: 999, title: 't', question: { type: q.type ?? 'mc', prompt: q.prompt, options: q.options, label }, startedAt: Date.now(), durationMs: 60000, correct: 0, counts: [30, 1, 2, 3].slice(0, q.options.length), explanation: q.explanation });
      await board.getByText(`Soru ${index + 1} / 999`).waitFor();
      await fits(board, `${f} ${phase} ${q.prompt.slice(0, 50)}`).catch((e: Error) => bad.push(e.message));
    }
  }
  assert.deepEqual(bad, []);
});
