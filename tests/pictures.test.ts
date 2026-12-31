// Questions with a drawing: on the board, the tablet and the phone of a live game, and in the solo practice.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Pool, SeedQuestion } from '../src/game-model.ts';
import { errors, open, shot, type Page } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

const pool = JSON.parse(readFileSync(new URL('../src/questions/9-cografya.json', import.meta.url), 'utf8')) as Pool;
const THEME = 'Doğal Sistemler ve Süreçler';
const drawn = pool.questions.filter((q) => q.pic && q.theme === THEME);
/** Everything else counts as used before, so the questions with a drawing come first. */
const skip = (page: Page, key: string) => page.evaluate(([k, list]: [string, string[]]) => localStorage.setItem(k, JSON.stringify(list)), [key, pool.questions.filter((q) => !q.pic).map((q) => q.prompt)]);
const seen = async (page: Page, place: string, q: { pic?: SeedQuestion['pic'] }) => {
  const image = page.locator(place);
  await image.waitFor();
  await page.waitForFunction((s: string) => { const i = document.querySelector(s) as HTMLImageElement; return i.complete && i.naturalWidth > 0; }, place);
  assert.equal(await image.getAttribute('alt'), q.pic!.alt);
  const box = await image.boundingBox();
  assert.ok(box.width > 150 && box.height > 90, `${place} ${JSON.stringify(box)}`);
};

test('a live game with drawings', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('resimci');
  await stop();
  await admin(`teachers/${uid}`, true);
  const t = await open('', 800, 1200);
  await t.evaluate(() => localStorage.setItem('test-teacher', 'resimci'));
  await skip(t, 'zil-caldi:played:v1');
  const button = (name: string) => t.getByRole('button', { name, exact: true });
  await t.getByRole('link', { name: 'Öğretmen girişi' }).click();
  await button('Google ile gir').click();
  await button('9. sınıf').click();
  await button('Coğrafya').click();
  await t.getByRole('checkbox', { name: new RegExp(THEME) }).check();
  await button('5').click();
  await button('Oyunu aç').click();
  const code = (await t.locator('.code-big').innerText()).replace(/\D/g, '');
  const [board, phone] = await Promise.all([open(`tahta/${code}`, 1280, 720), open(`oyna/${code}`, 360, 640)]);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await board.getByText('Papatya').waitFor();
  await button('Zili çal, başlat').click();
  const keys = (await peek(`games/${code}/host/questions`)) as { correct: number; options: string[]; pic?: { name: string; alt: string } }[];
  assert.ok(keys.filter((q) => q.pic).length >= 2, 'drawings come first');
  let shots = 0;
  for (let i = 0; i < 5; i++) {
    await phone.getByText(`Soru ${i + 1} / 5`).waitFor();
    await board.getByText(`Soru ${i + 1} / 5`).waitFor();
    const q = keys[i];
    if (q.pic) {
      await Promise.all([seen(phone, '.pic', q), seen(t, '.pic', q), seen(board, '.b-img .b-pic', q)]);
      await Promise.all([shot(phone, `r${++shots}-telefon`), shot(t, `r${shots}-tablet`), shot(board, `r${shots}-tahta`)]);
    }
    await phone.locator('.tile').nth((q.correct + 1) % q.options.length).click();
    await button(i < 4 ? 'Sıralamayı göster' : 'Kazananları göster').waitFor();
    if (q.pic) {
      await seen(board, '.b-shown .b-pic', q);
      await shot(board, `r${shots}-tahta-cevap`);
    }
    await button(i < 4 ? 'Sıralamayı göster' : 'Kazananları göster').click();
    if (i < 4) await button('Sonraki soru').click();
  }
  await t.getByText('En çok yanlış yapılan sorular').waitFor();
  assert.equal(await t.locator('.pic').count(), keys.slice(0, 3).filter((q) => q.pic).length);
  await button('Sonucu PDF yap').click();
  await t.waitForTimeout(300);
  await t.emulateMedia({ media: 'print' });
  await t.screenshot({ path: new URL('out/r9-kagit.png', import.meta.url).pathname, fullPage: true });
  assert.deepEqual(errors, []);
});

test('practising alone with drawings', { timeout: 60000 }, async () => {
  const page = await open('', 360, 640);
  await skip(page, 'zil-caldi:solo:v1');
  await page.getByRole('link', { name: 'Tek başına çalış' }).click();
  await page.getByRole('button', { name: '9', exact: true }).click();
  await page.getByRole('button', { name: 'Coğrafya' }).click();
  await page.getByRole('button', { name: THEME }).click();
  await page.getByRole('button', { name: '10 soruya başla' }).click();
  let found = 0;
  for (let i = 0; i < 10; i++) {
    await page.getByText(`Soru ${i + 1} / 10`).waitFor();
    const prompt = await page.locator('.prompt').evaluate((e: HTMLElement) => e.textContent);
    const q = drawn.find((x) => x.prompt === prompt);
    if (q) {
      await seen(page, '.pic', q);
      if (++found === 1) await shot(page, 'r8-tek-basina');
    } else assert.equal(await page.locator('.pic').count(), 0);
    await page.locator('.tile').first().click();
    await page.getByRole('button', { name: i === 9 ? 'Sonucumu göster' : 'Sıradaki soru' }).click();
  }
  assert.ok(found >= 3, 'ten questions over four outcomes: 3 or all 4 of the drawings');
  assert.deepEqual(errors, []);
});
