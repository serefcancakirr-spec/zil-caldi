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
