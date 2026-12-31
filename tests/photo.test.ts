// A photo in an own question: choosing, cropping, saving, changing, playing, and nothing left behind.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errors, open, shot, type Page } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

const FILE = new URL('./photo.jpg', import.meta.url).pathname; // 1200 × 880
const drawn = (page: Page, place: string) =>
  page.waitForFunction((s: string) => { const i = document.querySelector(s) as HTMLImageElement | null; return i?.tagName === 'IMG' && i.complete && i.naturalWidth > 0; }, place).then(() => page.locator(place).first().evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight]));

test('a photo in an own question', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('fotograf');
  await stop();
  await Promise.all([admin(`teachers/${uid}`, true), admin(`own/${uid}`, null), admin(`ownPhotos/${uid}`, null)]);
  const t = await open('', 800, 1200);
  await t.evaluate(() => localStorage.setItem('test-teacher', 'fotograf'));
  const button = (name: string) => t.getByRole('button', { name, exact: true });
  await t.getByRole('link', { name: 'Öğretmen girişi' }).click();
  await button('Google ile gir').click();
  await button('9. sınıf').click();
  await button('Matematik').click();
  await button('Kendi sorunu yaz').click();
  await button('+ Yeni soru yaz').click();
  await t.getByLabel('Soru', { exact: true }).fill('Çizimde verilen dikdörtgen bahçenin köşegeni kaç metredir?');
  for (const [i, text] of ['13', '17', '12', '15'].entries()) await t.getByLabel(`${'ABCD'[i]} seçeneği`).fill(text);
  await t.getByLabel('Doğru cevap: A').check();
  await t.getByText('Hesabında 50 resimlik yer var, 0 tanesi dolu.').waitFor();
  assert.equal(await t.getByLabel('Fotoğraf çek').getAttribute('capture'), 'environment');
  await shot(t, 'f1-resim-ekle');

  // A file that is no picture.
  await t.getByLabel('Galeriden seç').setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('nothing') });
  await t.getByText('Bu resim açılamadı. Başka bir resim seç.').waitFor();
  assert.equal(await button('Bu resmi kullan').count(), 0);
  await t.getByLabel('Başka resim').setInputFiles(FILE);
  await t.locator('.crop').waitFor();
  const area = await t.locator('.crop').boundingBox();
  assert.ok(Math.abs(area.width / area.height - 1200 / 880) < 0.02);
  // The corners by finger, by keys, and the whole frame.
  const drag = async (from: [number, number], to: [number, number]) => {
    await t.mouse.move(area.x + from[0] * area.width, area.y + from[1] * area.height);
    await t.mouse.down();
    await t.mouse.move(area.x + to[0] * area.width, area.y + to[1] * area.height, { steps: 4 });
    await t.mouse.up();
  };
  const frame = async () => {
    const box = await t.locator('.crop-frame').boundingBox();
    return [(box.x - area.x) / area.width, (box.y - area.y) / area.height, box.width / area.width, box.height / area.height].map((n) => Math.round(n * 100) / 100);
  };
  await drag([0.06, 0.06], [0.1, 0.2]);
  await drag([0.94, 0.94], [0.8, 0.85]);
  assert.deepEqual(await frame(), [0.1, 0.2, 0.7, 0.65]);
  await drag([0.4, 0.5], [0.0, 0.0]); // never over the edge
  assert.deepEqual(await frame(), [0, 0, 0.7, 0.65]);
  await drag([0.4, 0.3], [0.48, 0.48]);
  await t.getByRole('button', { name: 'Sağ alt köşe' }).press('ArrowRight');
  await drag([0.08, 0.18], [0.99, 0.99]); // never smaller than the least size
  assert.ok((await frame())[2] >= 0.11);
  await button('Döndür').click();
  assert.ok((await t.locator('.crop').boundingBox()).height > (await t.locator('.crop').boundingBox()).width, 'turned');
  for (let i = 0; i < 3; i++) await button('Döndür').click();
  await drag([0.06, 0.06], [0.07, 0.17]);
  await drag([0.94, 0.94], [0.89, 0.88]);
  // The shade stays on the picture.
  assert.equal(await t.evaluate(() => { const b = document.querySelector('.crop')!.getBoundingClientRect(); return document.elementFromPoint(b.left + 5, b.top - 40)?.closest('.crop') === null && getComputedStyle(document.querySelector('.crop-in')!).position === 'relative'; }), true);
  await shot(t, 'f2-kirp');
  await button('Bu resmi kullan').click();

  // Back on the form with everything still there.
  const [w, h] = await drawn(t, '.thumb');
  assert.ok(w <= 1000 && Math.abs(w / h - (0.82 * 1200) / (0.71 * 880)) < 0.04, `${w}x${h}`);
  assert.equal(await t.getByLabel('B seçeneği').inputValue(), '17');
  await shot(t, 'f3-resim-hazir');
  await button('Tahtada gör').click();
  await drawn(t, '.mini img.b-pic');
  await t.goBack();
  await t.getByLabel('Değiştir').setInputFiles(FILE); // the back key from the crop page keeps the old one
  await button('Bu resmi kullan').waitFor();
  await t.goBack();
  assert.deepEqual(await drawn(t, '.thumb'), [w, h]);
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();
  await t.getByText(/· Resimli/).waitFor();
  const photo = (await peek(`ownPhotos/${uid}/1`)) as string;
  assert.ok(photo.startsWith('data:image/jpeg;base64,') && photo.length <= 130000, `${photo.length}`);

  // A second question; its photo is changed, then taken off.
  await button('+ Yeni soru yaz').click();
  await button('Doğru / Yanlış').click();
  await t.getByLabel('Cümle', { exact: true }).fill('Bahçenin çevresi 34 metredir.');
  await t.getByLabel('Doğru cevap: Doğru').check();
  await t.getByLabel('Galeriden seç').setInputFiles(FILE);
  await button('Bu resmi kullan').click();
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();
  const second = (await peek(`ownPhotos/${uid}/2`)) as string;
  assert.ok(second && second !== photo);
  const edit = () => t.locator('.own-question', { hasText: 'çevresi' }).getByRole('button', { name: 'Düzelt' }).click();
  await edit();
  await drawn(t, '.thumb');
  await t.getByLabel('Değiştir').setInputFiles(FILE);
  await button('Döndür').click();
  await button('Bu resmi kullan').click();
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();
  assert.notEqual(await peek(`ownPhotos/${uid}/2`), second);
  assert.equal(await peek(`ownPhotos/${uid}/3`), null, 'no new place');
  await edit();
  await button('Resmi kaldır').click();
  await button('Kaydet').click();
  await t.getByText('Soru kaydedildi.').waitFor();
  assert.equal(await peek(`ownPhotos/${uid}/2`), null);

  // The game: the photo comes with its question and goes with it.
  await button('Geri').click();
  await button('Benim sorularım').click();
  await button('Oyunu aç').click();
  const code = (await t.locator('.code-big').innerText()).replace(/\D/g, '');
  const [board, phone] = await Promise.all([open(`tahta/${code}`, 1280, 720), open(`oyna/${code}`, 360, 640)]);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await board.getByText('Papatya').waitFor();
  assert.equal(await peek(`games/${code}/photo`), null, 'no photo before its question');
  const keys = (await peek(`games/${code}/host/questions`)) as { photo?: string; correct: number }[];
  assert.deepEqual(keys.map((q) => q.photo).sort(), ['1', undefined]);
  await button('Zili çal, başlat').click();
  for (let i = 0; i < 2; i++) {
    await phone.getByText(`Soru ${i + 1} / 2`).waitFor();
    await board.getByText(`Soru ${i + 1} / 2`).waitFor();
    const next = button(i ? 'Kazananları göster' : 'Sıralamayı göster');
    if (keys[i].photo) {
      await Promise.all([drawn(phone, '.pic'), drawn(board, '.b-img img.b-pic'), drawn(t, '.pic')]);
      await t.reload(); // the tablet is refreshed in the middle of the question
      await drawn(t, '.pic');
      await Promise.all([shot(phone, 'f4-telefon'), shot(board, 'f5-tahta'), shot(t, 'f6-tablet')]);
    } else {
      assert.equal(await peek(`games/${code}/photo`), null, 'only the photo of the open question');
      assert.equal(await phone.locator('.photo').count(), 0);
    }
    await phone.locator('.tile').nth(keys[i].correct ? 0 : 1).click();
    await next.waitFor();
    if (keys[i].photo) {
      await drawn(board, '.b-shown img.b-pic');
      await shot(board, 'f7-tahta-cevap');
    }
    await next.click();
    if (!i) await button('Sonraki soru').click();
  }
  await t.getByText('En çok yanlış yapılan sorular').waitFor();
  await drawn(t, 'img.pic');
  await button('Sonucu PDF yap').click();
  await t.emulateMedia({ media: 'print' });
  await drawn(t, 'img.paper-pic');
  await t.screenshot({ path: new URL('out/f8-kagit.png', import.meta.url).pathname, fullPage: true });
  await t.emulateMedia({ media: 'screen' });
  await t.keyboard.press('Escape');
  await button('Oyunu kapat ve sil').click();
  await t.getByRole('heading', { name: 'Yeni oyun' }).waitFor();
  assert.equal(await peek(`games/${code}`), null);
  assert.equal(await peek(`ownPhotos/${uid}/1`), photo, 'the teacher keeps the photo');

  // All places taken; and deleting a question deletes its photo.
  await admin(`own/${uid}/10-tarih`, Object.fromEntries(Array.from({ length: 49 }, (_, i) => [`k${i}`, { type: 'tf', prompt: `Cümle ${i}`, correct: 0, photo: `${i + 2}`, at: 1 }])));
  await button('9. sınıf').click();
  await button('Matematik').click();
  await button('Sorularımı aç').click();
  await button('+ Yeni soru yaz').click();
  await t.getByText('50 resimlik yerin doldu.').waitFor();
  await button('Geri').click();
  await t.locator('.own-question', { hasText: 'köşegeni' }).getByRole('button', { name: 'Sil' }).click();
  await button('Evet, sil').click();
  await t.getByText('Soru silindi.').waitFor();
  assert.equal(await peek(`ownPhotos/${uid}/1`), null);
  assert.deepEqual(errors, []);
});
