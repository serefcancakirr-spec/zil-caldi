// A whole game of fun questions: setting it up, points, the end on every screen, one more game, back to lessons.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errors, open, shot } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

test('a fun game', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('eglenen');
  await stop();
  await admin(`teachers/${uid}`, true);
  const t = await open('', 800, 1200);
  await t.evaluate(() => localStorage.setItem('test-teacher', 'eglenen'));
  await t.getByRole('link', { name: 'Öğretmen girişi' }).click();
  const button = (name: string) => t.getByRole('button', { name, exact: true });
  await button('Google ile gir').click();
  await button('Eğlence').click();
  assert.equal(await button('9. sınıf').count(), 0);
  await t.getByText('Seçtiğin yerde 240 soru var.').waitFor();
  for (const topic of ['Film ve Dizi', 'Türk Sineması ve Çizgi Film', 'Müzik', 'Spor', 'Oyunlar', 'İlginç Bilgiler']) await button(topic).click();
  await t.getByText('Önce en az bir konu seç.').waitFor();
  assert.ok(await button('Oyunu aç').isDisabled());
  await button('Müzik').click();
  await button('Spor').click();
  await button('5').click();
  await t.getByText('Seçtiğin yerde 80 soru var.').waitFor();
  await shot(t, 'e1-eglence-kur');
  await button('Oyunu aç').click();
  const code = (await t.locator('.code-big').innerText()).replace(/\D/g, '');
  const [board, phone] = await Promise.all([open(`tahta/${code}`, 1280, 720), open(`oyna/${code}`, 360, 640)]);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await board.getByText('Papatya').waitFor();
  await button('Zili çal, başlat').click();
  const keys = (await peek(`games/${code}/host/questions`)) as { correct: number; theme: string; fun?: boolean }[];
  assert.ok(keys.length === 5 && keys.every((q) => !q.fun && ['Müzik', 'Spor'].includes(q.theme)));
  for (let i = 0; i < 5; i++) {
    await phone.getByText(`Soru ${i + 1} / 5`).waitFor();
    if (i === 0) await shot(board, 'e2-eglence-tahta');
    await phone.locator('.tile').nth(i === 0 ? 1 - Math.min(1, keys[i].correct) : keys[i].correct).click();
    await phone.getByText(i === 0 ? /^Doğrusu:/ : /^\+(1[6-9]|20) puan$/).first().waitFor({ timeout: 10000 });
    await button(i < 4 ? 'Sıralamayı göster' : 'Kazananları göster').click();
    if (i < 4) await button('Sonraki soru').click();
  }
  await board.getByText('Tebrikler!').waitFor();
  await phone.getByText('Konulara göre sonucun').waitFor();
  assert.equal(await phone.getByText('Bu konuyu çalış').count(), 0, 'fun is not in the practice');
  await shot(phone, 'e3-eglence-ogrenci');
  await t.getByText('Sınıfı en çok şaşırtan soru').waitFor();
  assert.equal(await t.getByText(/PDF|Zorlanılan|kapat ve sil/).count(), 0);
  await shot(t, 'e4-eglence-bitti');
  await button('Bir eğlence oyunu daha').click();
  await t.getByText('Seçtiğin yerde 80 soru var.').waitFor(); // the same choices
  assert.equal(await peek(`games/${code}`), null);
  await button('Oyunu aç').click();
  await t.locator('.code-big').waitFor();
  const second = (await peek(`hosts/${uid}`)) as string;
  const next = (await peek(`games/${second}/host/questions`)) as { prompt: string }[];
  const first = new Set((keys as never as { prompt: string }[]).map((q) => q.prompt));
  assert.ok(next.every((q) => !first.has(q.prompt)), 'new questions first');
  await t.reload(); // the open game comes back, then is closed
  await t.getByRole('button', { name: 'Oyunu kapat' }).click();
  await button('Oyunu kapat ve sil').click();
  await t.getByRole('heading', { name: 'Yeni oyun' }).waitFor();
  await button('Ders').click();
  await button('9. sınıf').waitFor();
  assert.deepEqual(errors, []);
});
