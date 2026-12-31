// Practising alone, in a phone-sized browser.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Pool } from '../src/game-model.ts';
import { errors, open, shot, type Page } from './browser.ts';

const pool = (id: string) => JSON.parse(readFileSync(new URL(`../src/questions/${id}.json`, import.meta.url), 'utf8')) as Pool;
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('zil-caldi:mistakes:v1') ?? '[]').length);

/** Answers the question on the screen, right or wrong. */
const answer = async (page: Page, from: Pool, right: boolean) => {
  const prompt = await page.locator('.prompt').evaluate((e: HTMLElement) => e.textContent);
  const texts: string[] = await page.locator('.tile > span:last-child').allTextContents();
  const mine = from.questions.filter((q) => q.prompt === prompt);
  const good = mine[0].type === 'tf' ? mine[0].correct ?? 0 : texts.findIndex((t) => mine.some((q) => q.options[0] === t));
  assert.ok(good >= 0, `${prompt}`);
  await page.locator('.tile').nth(right ? good : (good + 1) % texts.length).click();
  await page.getByText(right ? 'Doğru ✓' : 'Bu sefer olmadı', { exact: true }).waitFor();
};

test('a student practises alone and clears the mistakes', { timeout: 90000 }, async () => {
  const page = await open('', 360, 640);
  await page.getByRole('link', { name: 'Tek başına çalış' }).click();
  await page.getByRole('heading', { name: 'Tek başına çalış' }).waitFor();
  assert.equal(await page.getByText('Yanlışlarım').count(), 0, 'nothing to repeat yet');
  assert.ok(await page.getByRole('button', { name: 'Önce sınıfını seç' }).isDisabled());
  await page.getByRole('button', { name: '11', exact: true }).click();
  await page.getByRole('button', { name: 'Fizik' }).click();
  await page.getByRole('button', { name: 'Elektrik ve Manyetizma' }).click();
  await shot(page, 's1-secim');
  await page.getByRole('button', { name: '10 soruya başla' }).click();
  const fizik = pool('11-fizik');
  const seen = new Set<string>();
  for (let i = 0; i < 10; i++) {
    await page.getByText(`Soru ${i + 1} / 10`).waitFor();
    const prompt = await page.locator('.prompt').evaluate((e: HTMLElement) => e.textContent ?? '');
    seen.add(prompt);
    assert.ok(fizik.questions.some((q) => q.theme === 'Elektrik ve Manyetizma' && q.prompt === prompt), prompt);
    if (i === 0) await shot(page, 's2-soru');
    await answer(page, fizik, i >= 3);
    if (i === 0 || i === 3) await shot(page, i ? 's4-dogru' : 's3-yanlis');
    const next = page.getByRole('button', { name: i === 9 ? 'Sonucumu göster' : 'Sıradaki soru' });
    const box = await next.boundingBox();
    assert.ok(box.y + box.height <= 640, 'the next button is on the screen');
    await next.click();
  }
  assert.equal(seen.size, 10);
  await page.getByText('10 soruda 7 doğru').waitFor();
  await shot(page, 's5-tur-sonu');
  assert.equal(await saved(page), 3);

  // Two of three right now, then the page is closed and opened again.
  await page.getByRole('button', { name: '3 yanlışımı şimdi çöz' }).click();
  for (let i = 0; i < 3; i++) {
    await answer(page, fizik, i > 0);
    await page.getByRole('button', { name: i === 2 ? 'Sonucumu göster' : 'Sıradaki soru' }).click();
  }
  await page.getByText('3 soruda 2 doğru').waitFor();
  assert.equal(await saved(page), 1);
  await page.reload();
  await page.getByText('Tekrar bekleyen 1 sorun var.').waitFor();
  await page.getByRole('button', { name: 'Yanlışlarımı aç' }).click();
  await page.getByText('11. sınıf Fizik').waitFor();
  await shot(page, 's6-yanlislarim');
  await page.getByRole('button', { name: /tekrar et/ }).click();
  await answer(page, fizik, true);
  await page.getByRole('button', { name: 'Sonucumu göster' }).click();
  await page.getByText('Hepsini çözdün!').waitFor();
  await shot(page, 's7-hepsi');
  assert.equal(await saved(page), 0);
  // New questions come first in the next round; leaving in the middle is fine.
  await page.getByRole('button', { name: 'Yeni sorular' }).click();
  await page.getByText('Soru 1 / 10').waitFor();
  await answer(page, fizik, true);
  await page.getByRole('button', { name: 'Sıradaki soru' }).click();
  // Leaving asks first: the arrow on the page and the phone's own back key.
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await shot(page, 's8-cikis-sorusu');
  await page.getByRole('button', { name: 'Hayır, devam et' }).click();
  await page.getByText('Soru 2 / 10').waitFor();
  await page.evaluate(() => history.back());
  await page.getByText('Çalışmadan çıkmak istiyor musun?').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.evaluate(() => history.back());
  await page.getByRole('button', { name: 'Evet, çık' }).click();
  await page.getByRole('heading', { name: 'Tek başına çalış' }).waitFor();
  await page.waitForTimeout(100);
  // Nothing is open now: the page goes back without asking.
  await page.getByRole('button', { name: '11', exact: true }).click();
  await page.getByRole('button', { name: 'Fizik' }).click();
  await page.getByRole('button', { name: '10 soruya başla' }).click();
  await page.getByText('Soru 1 / 10').waitFor();
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await page.getByRole('button', { name: 'Evet, çık' }).click();
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await page.getByLabel('Oyun kodu').waitFor();
  assert.deepEqual(errors, []);
});

test('English says True / False', { timeout: 60000 }, async () => {
  const page = await open('calis', 360, 640);
  const english = pool('5-ingilizce');
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: 'İngilizce', exact: true }).click();
  await page.getByRole('button', { name: 'School Life', exact: true }).click();
  await page.getByRole('button', { name: '10 soruya başla' }).click();
  let two = 0;
  for (let i = 0; i < 10; i++) {
    await page.getByText(`Soru ${i + 1} / 10`).waitFor();
    if ((await page.locator('.tile').count()) === 2) {
      assert.deepEqual(await page.locator('.tile').allTextContents(), ['T)True', 'F)False']);
      if (two++ === 0) await shot(page, 's9-true-false');
      await answer(page, english, false); // the mistake is still found by its text in the question file
    } else await answer(page, english, true);
    await page.getByRole('button', { name: i === 9 ? 'Sonucumu göster' : 'Sıradaki soru' }).click();
  }
  assert.equal(two, 3);
  await page.getByRole('button', { name: '3 yanlışımı şimdi çöz' }).click();
  for (let i = 0; i < 3; i++) {
    await answer(page, english, true);
    await page.getByRole('button', { name: i === 2 ? 'Sonucumu göster' : 'Sıradaki soru' }).click();
  }
  assert.equal(await saved(page), 0);
});

test('every subject and topic opens on a phone, without Firebase', { timeout: 60000 }, async () => {
  const page = await open('calis', 360, 640);
  const asked: string[] = [];
  page.on('request', (r: { url(): string }) => asked.push(r.url()));
  for (const file of readdirSync(new URL('../src/questions/', import.meta.url)).filter((f) => f !== 'index.json')) {
    const { grade, subject, themes } = pool(file.replace('.json', ''));
    await page.getByRole('button', { name: grade, exact: true }).click();
    await page.getByRole('button', { name: subject, exact: true }).click();
    await page.getByRole('button', { name: themes.at(-1), exact: true }).click();
    await page.getByRole('button', { name: /soruya başla/ }).waitFor();
    assert.equal(await page.getByRole('group', { name: 'Konu' }).getByRole('button').count(), themes.length + 1, file);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file);
  }
  assert.deepEqual(asked.filter((url) => /:9000|:9099|firebase|googleapis/.test(url)), []);
});
