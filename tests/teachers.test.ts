// A new teacher asks to join, the owner says yes, and later takes them out.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errors, open, scan, shot } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

test('asking to join, saying yes, taking out', { timeout: 60000 }, async () => {
  const enter = async (sub: string, width: number, height: number) => {
    const { uid, stop } = await connect(sub);
    await stop();
    const page = await open('ogretmen', width, height);
    await page.evaluate((s: string) => localStorage.setItem('test-teacher', s), sub);
    return { uid, page, signIn: () => page.getByRole('button', { name: 'Google ile gir' }).click() };
  };
  const owner = await enter('owner', 800, 1200), fresh = await enter('yeni', 390, 844);
  await admin(`teachers/${owner.uid}`, true);
  // Before the owner is written in the console: the page works, and shows the code to write there.
  const plain = await enter('teacher-c', 390, 844);
  await admin(`teachers/${plain.uid}`, true);
  await plain.signIn();
  await plain.page.getByRole('button', { name: 'Öğretmen davet et' }).click();
  await plain.page.getByText('Uygulamanın sahibi misin?').click();
  assert.equal(await plain.page.locator('.uid').innerText(), plain.uid);
  assert.ok((await scan(plain.page, '.qr'))?.endsWith('/#/ogretmen'));
  await shot(plain.page, 'o1-davet');
  await plain.page.evaluate(() => history.back());
  await plain.page.getByText('Yeni oyun').waitFor();

  await admin('owner', owner.uid);
  await fresh.page.getByText('Oyun açmak için').waitFor();
  await shot(fresh.page, 'o2-giris');
  await fresh.page.getByRole('link', { name: 'Nasıl kullanılır?' }).click();
  await fresh.page.getByText('Zili çal').waitFor();
  await shot(fresh.page, 'o3-rehber');
  await fresh.page.getByRole('button', { name: 'Geri', exact: true }).click();
  await fresh.signIn();
  await fresh.page.getByRole('button', { name: 'Katılmak istiyorum' }).click();
  await fresh.page.getByText('Adını ve branşını yaz.').waitFor();
  await fresh.page.getByLabel('Adın ve soyadın').fill('Deneme Öğretmen');
  await fresh.page.getByLabel('Branşın').fill('Fizik');
  await shot(fresh.page, 'o4-istek');
  await fresh.page.getByRole('button', { name: 'Katılmak istiyorum' }).click();
  await fresh.page.getByText('İsteğin gönderildi').waitFor();
  await shot(fresh.page, 'o5-bekliyor');

  await owner.signIn();
  await owner.page.getByText(/öğretmen katılmak istiyor/).waitFor();
  await shot(owner.page, 'o6-haber');
  await owner.page.getByRole('button', { name: 'Katılma isteklerini aç' }).click();
  await owner.page.getByText('yeni@example.com').waitFor();
  await owner.page.getByRole('button', { name: 'Deneme Öğretmen, reddet' }).click();
  await fresh.page.getByText('İsteğin kabul edilmedi').waitFor();
  await fresh.page.getByRole('button', { name: 'Katılmak istiyorum' }).click();
  await owner.page.getByText('yeni@example.com').waitFor();
  await shot(owner.page, 'o7-istekler');
  await owner.page.getByRole('button', { name: 'Deneme Öğretmen, onayla' }).click();
  await fresh.page.getByText('Onaylandın!').waitFor();
  await shot(fresh.page, 'o8-onaylandi');
  assert.equal(await peek(`requests/${fresh.uid}`), null, 'the address is deleted');
  assert.deepEqual(await peek(`profiles/${fresh.uid}`), { name: 'Deneme Öğretmen', subject: 'Fizik' });
  await fresh.page.getByRole('button', { name: 'Hemen oyun kur' }).click();
  await fresh.page.getByText('Yeni oyun').waitFor();
  assert.equal(await fresh.page.getByText(/katılmak istiyor/).count(), 0, 'only the owner sees requests');
  await fresh.page.reload();
  await fresh.page.getByText('Yeni oyun').waitFor();

  await owner.page.getByRole('button', { name: 'Deneme Öğretmen, çıkar' }).click();
  await shot(owner.page, 'o9-cikar');
  await owner.page.getByRole('button', { name: 'Evet, çıkar' }).click();
  await fresh.page.getByText('Hoş geldin!').waitFor();
  // Invite → list → game, with the back key.
  await owner.page.getByRole('button', { name: 'Öğretmen davet et' }).click();
  await owner.page.getByRole('heading', { name: 'Öğretmen davet et' }).waitFor();
  await owner.page.evaluate(() => history.back());
  await owner.page.getByRole('heading', { name: 'Öğretmenler' }).waitFor();
  await owner.page.evaluate(() => history.back());
  await owner.page.getByText('Yeni oyun').waitFor();
  assert.deepEqual(errors, []);
});

test('a teacher reports a mistake during a game, the owner reads it', { timeout: 90000 }, async () => {
  const [{ uid, stop }, owner] = await Promise.all([connect('bildiren'), connect('owner')]);
  await Promise.all([stop(), owner.stop()]);
  await admin(`teachers/${uid}`, true);
  await admin(`profiles/${uid}`, { name: 'Deneme Bildiren', subject: 'Matematik' });
  await admin(`teachers/${owner.uid}`, true);
  await admin('owner', owner.uid);
  const enter = async (sub: string) => {
    const page = await open('', 800, 1200);
    await page.evaluate((s: string) => localStorage.setItem('test-teacher', s), sub);
    await page.getByRole('link', { name: 'Öğretmen girişi' }).click();
    await page.getByRole('button', { name: 'Google ile gir' }).click();
    await page.getByRole('heading', { name: 'Yeni oyun' }).waitFor();
    return page;
  };
  const t = await enter('bildiren');
  await t.getByRole('button', { name: '9. sınıf' }).click();
  await t.getByRole('button', { name: 'Matematik' }).click();
  await t.getByRole('checkbox', { name: /Sayılar/ }).check();
  await t.getByRole('button', { name: '5', exact: true }).click();
  await t.getByRole('button', { name: 'Oyunu aç' }).click();
  const code = (await t.locator('.code-big').innerText()).replace(/\D/g, '');
  const phone = await open(`oyna/${code}`, 360, 640);
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await t.getByRole('button', { name: 'Zili çal, başlat' }).click();
  await phone.locator('.tile').first().waitFor();
  const report = t.getByRole('button', { name: 'Bu soruda hata var' });
  assert.equal(await report.count(), 0, 'not while the question is open');
  await phone.locator('.tile').first().click();
  await report.click();
  const box = t.getByRole('dialog');
  await box.getByRole('button', { name: 'Gönder' }).click();
  await box.getByText('Önce ne yanlış, onu seç.').waitFor();
  await box.getByRole('button', { name: 'Yazım hatası' }).click();
  await box.getByLabel('Not (istersen)').fill('Deneme notu: bir harf eksik.');
  await shot(t, 'b1-hata-bildir');
  await box.getByRole('button', { name: 'Gönder' }).click();
  await t.getByText('Bildirildi, teşekkürler ✓').waitFor();
  assert.equal(await phone.getByText(/hata var/).count(), 0, 'students see nothing of it');
  const { prompt } = ((await peek(`games/${code}/host/questions`)) as { prompt: string }[])[0];
  await t.getByRole('button', { name: 'Sıralamayı göster' }).click(); // the game goes on
  await t.getByRole('button', { name: 'Sonraki soru' }).waitFor();
  assert.equal(await t.getByText(/soru bildirildi/).count(), 0);

  const o = await enter('owner');
  await o.getByText(/\d+ soru bildirildi/).waitFor();
  await o.getByRole('button', { name: 'Bildirilen soruları aç' }).click();
  const card = o.locator('.own-question', { hasText: 'Deneme notu: bir harf eksik.' });
  await card.getByText(/^Deneme Bildiren · /).waitFor();
  assert.equal((await card.locator('.prompt').innerText()).replace(/\s+/g, ''), prompt.replace(/\s+/g, ''));
  await card.getByText('Soruyu gör').click();
  await card.locator('.whole .own-right').waitFor();
  await shot(o, 'b2-bildirilenler');
  await o.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await o.getByRole('button', { name: 'Listeyi kopyala' }).click();
  await o.getByText('Liste kopyalandı.').waitFor();
  const text = (await o.evaluate(() => navigator.clipboard.readText())) as string;
  assert.ok(text.includes('Öğretmenin notu: Deneme notu') && !text.includes('Bildiren') && !text.includes(uid), text);
  await card.getByRole('button', { name: 'Düzeltildi, sil' }).click();
  await o.getByRole('button', { name: 'Evet, sil' }).click();
  await card.waitFor({ state: 'detached' });
  await o.setViewportSize({ width: 360, height: 740 });
  await o.getByRole('button', { name: 'Geri' }).click();
  await o.getByRole('heading', { name: 'Yeni oyun' }).waitFor();
  assert.deepEqual(errors, []);
});
