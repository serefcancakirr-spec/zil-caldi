// Installing as an app, and practising alone without internet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fits, open, shot } from './browser.ts';

const HOME = process.env.URL ?? 'http://127.0.0.1:4190/';
const ready = `navigator.serviceWorker.ready.then(() => new Promise((ok) => (navigator.serviceWorker.controller ? ok() : navigator.serviceWorker.addEventListener('controllerchange', ok))))`;

test('the manifest and its icons are complete', async () => {
  const page = await open('', 390, 844); // fetched in the page: Node refuses port 4190
  const sizes = await page.evaluate(async () => {
    const manifest = await (await fetch('./manifest.webmanifest')).json();
    const real = async (src: string) => createImageBitmap(await (await fetch(src)).blob()).then((p) => `${p.width}x${p.height}`);
    return { display: manifest.display, icons: await Promise.all(manifest.icons.map(async (i: { src: string; sizes: string }) => [i.sizes, await real(i.src)])) };
  });
  assert.equal(sizes.display, 'standalone');
  assert.equal(sizes.icons.length, 4);
  for (const [said, real] of sizes.icons) assert.equal(real, said);
  // Chromium itself finds nothing that stops installing.
  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(installabilityErrors.filter((e: { errorId: string }) => e.errorId !== 'in-incognito'), []);
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /rel="manifest"/);
});

test('practising alone works without internet', { timeout: 60000 }, async () => {
  const page = await open('', 390, 844);
  await page.evaluate(ready);
  const cached = () => page.evaluate(async () => (await caches.open((await caches.keys())[0])).keys().then((all) => all.filter((r) => /assets\/\d+-/.test(r.url)).length));
  assert.equal(await cached(), 0, 'a phone in class does not download all the questions');
  // The installed app keeps every subject (53) and every drawing (60).
  await page.evaluate(() => navigator.serviceWorker.ready.then((r) => r.active!.postMessage('save-all')));
  for (let i = 0; i < 100 && (await cached()) < 113; i++) await page.waitForTimeout(100);
  assert.equal(await cached(), 113);
  await page.context().setOffline(true);
  await page.goto(`${HOME}#/calis`);
  await page.reload();
  await page.getByRole('button', { name: '7', exact: true }).click();
  await page.getByRole('button', { name: 'Fen Bilimleri' }).click();
  await page.getByRole('button', { name: '10 soruya başla' }).click();
  await page.getByText('Soru 1 / 10').waitFor();
  await page.locator('.tile').first().click();
  await page.getByRole('button', { name: 'Sıradaki soru' }).waitFor();
  await page.goto(`${HOME}#/`);
  await page.getByLabel('Oyun kodu').waitFor();
});

test('the install button: the browser asks, or the steps are shown', async () => {
  const page = await open('', 360, 640);
  const button = page.getByRole('button', { name: 'Uygulama olarak yükle' });
  await button.click();
  await page.getByText('iPhone ve iPad:').waitFor();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await shot(page, 'y1-yukle-adimlar');
  await page.evaluate(() => {
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => ({ outcome: 'accepted' }) });
    dispatchEvent(offer);
  });
  await page.getByText('iPhone ve iPad:').waitFor({ state: 'detached' });
  await button.click();
  await page.getByText('Simge birazdan ana ekranında olur.').waitFor();
  await fits(page, 'install');
});
