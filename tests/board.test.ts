// The board with the longest questions of every file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { crowd, fits, open } from './browser.ts';
import { admin, connect } from './virtual.ts';

const PHOTO = `data:image/jpeg;base64,${readFileSync(new globalThis.URL('./photo.jpg', import.meta.url)).toString('base64')}`;

test('every question fits on the board, also the longest ones', { timeout: 180000 }, async () => {
  const { readdirSync } = await import('node:fs');
  const dir = new globalThis.URL('../src/questions/', import.meta.url);
  const host = await connect('fits');
  crowd.push(host);
  type Q = { own?: boolean; photo?: boolean; type?: string; prompt: string; options: string[]; explanation: string; pic?: { name: string; alt: string } };
  const all = readdirSync(dir).filter((f) => f !== 'index.json').flatMap((f) => (JSON.parse(readFileSync(new globalThis.URL(f, dir), 'utf8')).questions as Q[]).map((q) => ({ f, q })));
  const size = (q: Q) => q.prompt.length + 40 * (q.prompt.split('\n').length - 1) + 4 * Math.max(...q.options.map((o) => o.length));
  const pick = [...all.sort((a, b) => size(b.q) - size(a.q)).slice(0, 60), ...[...all].sort((a, b) => b.q.explanation.length - a.q.explanation.length).slice(0, 15), ...all.filter(({ q }) => q.type === 'tf' || q.pic)];
  // The fullest question of every length of prompt and options, because the sizes of the writing go in steps.
  const steps = new Map<string, (typeof all)[number]>();
  for (const x of all) {
    if (x.q.type === 'tf' || x.q.pic) continue;
    const step = [x.q.prompt.length / 15, Math.max(...x.q.options.map((o) => o.length)) / 10, x.q.prompt.split('\n').length].map(Math.floor).join();
    if (!steps.has(step)) steps.set(step, x);
  }
  for (const x of steps.values()) if (!pick.includes(x)) pick.push(x);
  const bad: string[] = [];
  const run = async (code: string, mine: typeof pick) => {
    await admin(`games/${code}`, { photo: PHOTO, meta: { hostUid: host.uid }, state: { phase: 'lobby', index: -1, count: 1, title: 't' } });
    const board = await open(`tahta/${code}`, 1280, 720);
    await board.getByRole('button', { name: 'Tahtayı aç' }).click();
    let index = 0, seen = false;
    for (const { f, q } of mine) {
      for (const phase of ['question', 'reveal']) {
        const label = `${++index}`;
        await admin(`games/${code}/state`, { phase, index, count: 999, title: 't', question: { type: q.type ?? 'mc', prompt: q.prompt, options: q.options, label, ...(q.own ? { own: true } : {}), ...(q.pic ? { pic: q.pic } : {}), ...(q.photo ? { photo: true } : {}) }, startedAt: Date.now(), durationMs: 60000, correct: 0, counts: [30, 1, 2, 3].slice(0, q.options.length), explanation: q.explanation });
        await board.getByText(`Soru ${index + 1} / 999`).waitFor();
        if (q.photo) assert.ok((await board.locator('img.b-pic').boundingBox()).height > 200, `${phase}: the photo is too small`);
        if (q.pic) await board.locator('.b-pic').evaluate((i: HTMLImageElement) => i.decode());
        await fits(board, `${f} ${phase} ${q.prompt.slice(0, 50)}`).catch((e: Error) => bad.push(e.message));
        if (q.pic && ['9-cog-harita-iklim', '10-mat-rasyonel', '10-kim-boru', '10-biy-solunum', '11-kim-isi', '5-fen-hucre', '5-sos-harita-komsu-1', '6-mat-oruntu', '7-fen-is', '7-mat-kup-gorunum', '8-ink-harita-ankara', '11-cog-etki', '11-cog-harita-baraj'].includes(q.pic.name)) await board.screenshot({ path: new globalThis.URL(`out/r-${q.pic.name}-${phase}.png`, import.meta.url).pathname });
        if (!seen && phase === 'question' && q.prompt.startsWith('Zeytin ağacı yüzlerce')) { seen = true; await board.screenshot({ path: new globalThis.URL('out/6c-tahta-uzun-soru.png', import.meta.url).pathname }); }
      }
    }
  };
  // The fullest questions a teacher can write (see LIMITS in src/own-model.ts).
  const words = (n: number) => 'Öğrenciler güzel sözcüklerle uzun bir cümle yazdı, '.repeat(20).slice(0, n - 1) + 'n';
  const own = (prompt: string, option: number, explanation = 250, type = 'mc', photo = false) => ({ f: photo ? 'photo' : 'own', q: { own: true, ...(photo ? { photo } : {}), type, prompt, options: type === 'tf' ? ['Doğru', 'Yanlış'] : [1, 2, 3, 4].map((n) => `${n} ${words(option - 2)}`), explanation: words(explanation) } });
  const lines = (n: number, length: number) => Array.from({ length: n }, () => words(length)).join('\n');
  for (const option of [5, 24, 40, 60, 80]) for (const prompt of [words(20), words(110), words(150), words(151), words(400), lines(3, 49), lines(4, 30), lines(8, 5), lines(8, 49)]) pick.push(own(prompt, option));
  // The same with a photo: standing, lying and square ones have the same place.
  for (const option of [5, 40, 80]) for (const prompt of [words(20), words(150), words(400), lines(8, 5)]) pick.push(own(prompt, option, 250, 'mc', true));
  pick.push(own(words(400), 0, 250, 'tf', true));
  pick.push(own(words(400), 0, 250, 'tf'), own('W'.repeat(400), 80), own(words(100), 80, 0));
  await Promise.all([0, 1, 2].map((n) => run(`55555${n}`, pick.filter((_, i) => i % 3 === n))));
  console.log(`${pick.length} questions on the board`);
  assert.deepEqual(bad, []);
});
