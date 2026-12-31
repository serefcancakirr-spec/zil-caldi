// Browsers for the tests: opening pages and checking that nothing is cut off.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after } from 'node:test';
import type { connect } from './virtual.ts';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const URL = process.env.URL ?? 'http://127.0.0.1:4190/', OUT = new globalThis.URL('./out/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
export const errors: string[] = [];
export const open = async (path: string, width: number, height: number) => {
  const page = await (await browser.newContext({ viewport: { width, height }, locale: 'tr-TR', deviceScaleFactor: 2 })).newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e: Error) => errors.push(`${path}: ${e.message}`));
  page.on('console', (m: { type(): string; text(): string }) => m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED|WebSocket|unload is not allowed/.test(m.text()) && errors.push(`${path}: ${m.text()}`));
  await page.goto(`${URL}#/${path}`);
  return page;
};
export type Page = Awaited<ReturnType<typeof open>>;
export const crowd: Awaited<ReturnType<typeof connect>>[] = [];
after(async () => {
  await browser.close();
  await Promise.all(crowd.map((c) => c.stop()));
});
/** Nothing may be cut off on the board or wider than a phone. */
export const fits = async (page: Page, what: string) => {
  const over = await page.evaluate(() => {
    const board = document.querySelector('.board');
    const el = board ?? document.documentElement;
    const cut = board ? [...board.querySelectorAll('.card, .b-lobby-teams, .b-teams, .tile, .b-question, .b-img, .b-shown, .b-pic, .b-tiles, .b-foot, .b-explain, .b-top, .b-bars, .b-names, li')].filter((e) => e.getBoundingClientRect().bottom > innerHeight + 1 || e.scrollHeight > e.clientHeight + 6).map((e) => e.className) : [];
    return { x: el.scrollWidth - el.clientWidth, y: board ? el.scrollHeight - el.clientHeight : 0, cut };
  });
  assert.ok(over.x <= 1 && over.y <= 1 && over.cut.length === 0, `${what}: ${JSON.stringify(over)}`);
};
export const shot = async (page: Page, name: string) => {
  await fits(page, name);
  await page.screenshot({ path: `${OUT}${name}.png` });
};
/** What a phone reads from a QR code on the page. */
export const scan = async (page: Page, image: string): Promise<string | undefined> => {
  await page.locator(image).waitFor();
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('jsqr') });
  return page.evaluate((selector: string) => {
    const img = document.querySelector(selector) as HTMLImageElement;
    const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    const context = canvas.getContext('2d')!;
    context.drawImage(img, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    return (window as never as { jsQR: (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null }).jsQR(pixels.data, canvas.width, canvas.height)?.data;
  }, image);
};
