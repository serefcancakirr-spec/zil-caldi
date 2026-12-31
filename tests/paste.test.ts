// Pasting many questions at once: finding them, looking at the unclear ones, saving only the ready ones.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errors, open, shot } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

const TEXT = `1. My sister ---- to school by bus every day.
A) goes   B) go   C) going   D) gone
2. We ---- at home yesterday evening.
A) were
B) was
C) are
D) is
E) been
3. Which one is a school subject?
A) Biology   B) Library   C) Canteen   D) Garden
4. Altı çizili sözcüğün anlamı hangisidir?
A) okul   B) ev   C) park   D) sokak
5. This one stays out.
A) a   B) b   C) c   D) d
6. A short one.
A) one   B) two   C) three

Cevaplar: 1-A 2-A 4-B 5-C 6-A`;

test('pasting questions', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('toplu');
  await stop();
  await admin(`teachers/${uid}`, true);
  await admin(`own/${uid}`, null);
  const t = await open('', 800, 1200);
  await t.evaluate(() => localStorage.setItem('test-teacher', 'toplu'));
  await t.getByRole('link', { name: 'Öğretmen girişi' }).click();
  const button = (name: string) => t.getByRole('button', { name, exact: true });
  await button('Google ile gir').click();
  await button('9. sınıf').click();
  await button('İngilizce').click();
  await button('Kendi sorunu yaz').click();
  await button('Soruları toplu yapıştır').click();
  const box = t.locator('#pasted');
  await box.fill('Merhaba');
  await button('Soruları ayır').click();
  await t.getByText(/^Soru bulunamadı/).waitFor();
  await box.fill(TEXT);
  await shot(t, 'y1-yapistir');
  await button('Soruları ayır').click();
  await t.getByRole('heading', { name: '6 soru bulundu' }).waitFor();
  await t.getByText('3 soru hazır, 3 soruya bakman gerekiyor.').waitFor();
  assert.deepEqual(await t.locator('.found').evaluateAll((all: HTMLElement[]) => all.map((e) => e.dataset.no)), ['3', '4', '6', '1', '2', '5']);
  await shot(t, 'y2-kontrol');
  const q = (no: number) => t.locator(`.found[data-no="${no}"]`);
  await q(2).getByText('Oyunda dört seçenek olur: E seçeneği çıkarıldı.').waitFor();
  await q(3).getByText('A) Biology').click();
  await q(3).getByText('Hazır ✓').waitFor();
  await q(5).getByRole('button', { name: 'Bunu alma' }).click();
  await q(5).getByText('Alınmayacak').waitFor();
  await t.getByText('Pembe çerçeveli 2 soru kaydedilmez.').waitFor();
  await q(6).getByRole('button', { name: 'Düzelt' }).click();
  await t.getByLabel('D seçeneği').fill('four');
  await t.goBack(); // asks first, nothing is lost
  await button('Hayır, devam et').click();
  await button('Tahtada gör').click();
  await t.locator('.mini .tile').getByText('four').waitFor();
  await button('Geri dön').click();
  await button('Tamam').click();
  await q(6).getByText('Hazır ✓').waitFor();
  await q(4).getByRole('button', { name: 'Böyle al' }).click();
  await t.goBack(); // the choices of this page: asks too
  await t.getByText(/Bu ekranda yaptığın seçimler silinir/).waitFor();
  await button('Hayır, devam et').click();
  await t.getByLabel('Hepsinin konusu (istersen)').fill('Karışık tekrar');
  await button('5 soruyu kaydet').click();
  await t.getByText('5 soru kaydedildi.').waitFor();
  await shot(t, 'y3-kaydedildi');
  // In the order of the text, with the right option first.
  assert.deepEqual(await t.locator('.own-right').allInnerTexts(), ['goes', 'were', 'Biology', 'ev', 'one']);
  const saved = Object.values((await peek(`own/${uid}/9-ingilizce`)) as Record<string, { prompt: string; options: string[]; topic: string }>);
  assert.ok(saved.length === 5 && saved.every((x) => x.options.length === 4));
  assert.deepEqual(saved.map((x) => x.topic).sort(), Array(5).fill('Karışık tekrar'));
  // The same text again: the app says what is already there.
  await button('Soruları toplu yapıştır').click();
  await box.fill(TEXT);
  await button('Soruları ayır').click();
  await q(1).getByText('Bu soru sende var').waitFor();
  await t.setViewportSize({ width: 360, height: 740 });
  await shot(t, 'y4-telefonda');
  await button('Geri').click(); // nothing chosen here: back to the text, then asks
  await button('Geri').click();
  await button('Evet, çık').click();
  await t.getByRole('heading', { name: 'Sorularım' }).waitFor();
  await button('Geri').click();
  await t.getByRole('heading', { name: 'Yeni oyun' }).waitFor();
  assert.deepEqual(errors, []);
});
