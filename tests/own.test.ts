// A teacher writes own questions, corrects and deletes one, and plays a mixed game with them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errors, open, shot } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

test('own questions, from writing to playing', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('sorum');
  await stop();
  await admin(`teachers/${uid}`, true);
  await admin(`own/${uid}`, null);
  const t = await open('', 800, 1200);
  await t.evaluate(() => localStorage.setItem('test-teacher', 'sorum'));
  await t.getByRole('link', { name: 'Öğretmen girişi' }).click();
  await t.getByRole('button', { name: 'Google ile gir' }).click();
  const button = (name: string, exact = true) => t.getByRole('button', { name, exact });
  await button('9. sınıf').click();
  await button('İngilizce').click();
  await button('Benim sorularım').click();
  await t.getByText('Bu derste henüz sorun yok. Önce soru yaz.').waitFor();
  assert.ok(await button('Oyunu aç').isDisabled());
  await button('Kendi sorunu yaz').click();
  await button('+ Yeni soru yaz').click();
  await button('Kaydet').click();
  await t.getByText('Soruyu yaz.').waitFor();
  await t.getByLabel('Soru', { exact: true }).fill('Ali plays football every Sunday.\nWhat does Ali do every Sunday?');
  for (const [i, text] of ['He reads a book', 'He plays football', 'He visits his uncle', 'He watches a film'].entries()) await t.getByLabel(`${'ABCD'[i]} seçeneği`).fill(text);
  await button('Kaydet').click();
  await t.getByText('Doğru cevabın yanındaki yuvarlağa dokun.', { exact: true }).waitFor();
  await t.getByLabel('Doğru cevap: B').check();
  await t.getByLabel('Konu (istersen)').fill('Geniş zaman');
  await shot(t, 'o1-soru-yaz');
  await button('Tahtada gör').click();
  await t.locator('.mini .tile').getByText('He plays football').waitFor();
  await t.waitForTimeout(150);
  const slate = await t.locator('.mini').evaluate((mini: Element) => [mini.clientWidth / mini.clientHeight, mini.querySelector('.board')!.getBoundingClientRect().width / mini.clientWidth]);
  assert.ok(Math.abs(slate[0] - 16 / 9) < 0.03 && Math.abs(slate[1] - 1) < 0.02, String(slate));
  await t.screenshot({ path: new URL('out/o2-tahtada-gor.png', import.meta.url).pathname });
  await t.goBack(); // the back key of the tablet: to the form, nothing lost
  assert.equal(await t.getByLabel('Konu (istersen)').inputValue(), 'Geniş zaman');
  await t.goBack(); // and from the form: asks first
  await t.getByText('Yazdıkların kaybolur.').waitFor();
  await button('Hayır, yazmaya devam et').click();
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();

  await button('+ Yeni soru yaz').click();
  await button('True / False').click();
  await t.getByLabel('Cümle', { exact: true }).fill('“Library” kitap satılan yer demektir.');
  await t.getByLabel('Doğru cevap: False').check();
  await shot(t, 'o3-dogru-yanlis');
  await button('Kaydet').click();
  await t.getByText('Doğrusu: False').waitFor();
  await button('+ Yeni soru yaz').click();
  await button('True / False').click();
  await t.getByLabel('Cümle', { exact: true }).fill('Silinecek soru');
  await t.getByLabel('Doğru cevap: True').check();
  await button('Kaydet').click();
  await t.locator('.own-question').nth(2).waitFor();
  await t.locator('.own-question', { hasText: 'Silinecek' }).getByRole('button', { name: 'Sil' }).click();
  await button('Evet, sil').click();
  await t.getByText('Soru silindi.').waitFor();
  await t.locator('.own-question', { hasText: 'Library' }).getByRole('button', { name: 'Düzelt' }).click();
  await t.getByLabel('Açıklama (istersen)').fill('Library kütüphane demektir.');
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();
  assert.equal(await t.locator('.own-question').count(), 2);
  await shot(t, 'o4-sorularim');
  const saved = Object.values((await peek(`own/${uid}/9-ingilizce`)) as Record<string, { type: string; options?: string[]; correct?: number; explanation?: string }>);
  assert.equal(saved.find((q) => q.type === 'mc')?.options?.[0], 'He plays football');
  assert.deepEqual([saved.find((q) => q.type === 'tf')?.correct, saved.find((q) => q.type === 'tf')?.explanation], [1, 'Library kütüphane demektir.']);

  // Back at the setup: the choices are still there.
  await button('Geri').click();
  await t.getByText('2 sorun var, oyun 2 soruluk olur.').waitFor();
  await button('Karışık').click();
  await button('5').click();
  await t.locator('.theme input').first().check();
  await t.getByText('Oyuna 2 soru senden, 3 soru hazırlardan gelir.').waitFor();
  await shot(t, 'o5-karisik');
  await button('Oyunu aç').click();
  const code = (await t.locator('.code-big').innerText()).replace(/\D/g, '');
  const questions = (await peek(`games/${code}/host/questions`)) as { own?: boolean; prompt: string; correct: number }[];
  assert.deepEqual(questions.map((q) => Boolean(q.own)), [true, true, false, false, false]);
  const phone = await open(`oyna/${code}`, 360, 640);
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await phone.getByText(/Hoş geldin/).waitFor();
  const board = await open(`tahta/${code}`, 1280, 720);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await t.getByRole('button', { name: 'Zili çal, başlat' }).click();
  for (let i = 0; i < 5; i++) {
    await phone.getByText(`Soru ${i + 1} / 5`).waitFor();
    if (i < 2) await board.getByText('· Öğretmenin sorusu').waitFor();
    if (i === 0) await shot(board, 'o6-tahta');
    await phone.locator('.tile').nth(i < 2 ? (questions[i].correct + 1) % 2 : questions[i].correct).click();
    await phone.getByRole('heading', { name: i < 2 ? 'Bu sefer olmadı' : /Doğru/ }).waitFor();
    await t.getByRole('button', { name: i < 4 ? 'Sıralamayı göster' : 'Kazananları göster' }).click();
    if (i < 4) await t.getByRole('button', { name: 'Sonraki soru' }).click();
  }
  // Own topics are in the student's result, without a link to practise them alone (only the ready questions are there).
  await phone.locator('.own-target', { hasText: 'Geniş zaman' }).waitFor();
  assert.equal(await phone.locator('.own-target', { hasText: 'Geniş zaman' }).getByRole('link').count(), 0);
  await shot(phone, 'o7-ogrenci-son');
  await t.getByRole('button', { name: 'Zorlanılanlardan yeni oyun hazırla' }).click();
  await t.getByText('2 sorun var, oyun 2 soruluk olur.').waitFor();
  assert.equal(await button('Benim sorularım').getAttribute('aria-pressed'), 'true');

  // Another teacher sees nothing of it.
  const second = await connect('sorum-2');
  await second.stop();
  await admin(`teachers/${second.uid}`, true);
  const other = await open('', 360, 740);
  await other.evaluate(() => localStorage.setItem('test-teacher', 'sorum-2'));
  await other.getByRole('link', { name: 'Öğretmen girişi' }).click();
  await other.getByRole('button', { name: 'Google ile gir' }).click();
  await other.getByRole('button', { name: '9. sınıf' }).click();
  await other.getByRole('button', { name: 'İngilizce' }).click();
  await other.getByRole('button', { name: 'Kendi sorunu yaz' }).click();
  await other.getByText('Bu derste henüz sorun yok.').waitFor();
  await other.getByRole('button', { name: '+ Yeni soru yaz' }).click();
  await shot(other, 'o8-telefonda');
  assert.deepEqual(errors, []);
});
