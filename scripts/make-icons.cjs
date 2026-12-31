// App icons from public/bell.svg. Usage: node scripts/make-icons.cjs (needs Playwright with Chromium).
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const { readFileSync } = require('node:fs');
const root = `${__dirname}/../public/`;
const svg = readFileSync(`${root}bell.svg`, 'utf8');
// Android cuts maskable icons into a circle and iOS rounds the corners itself: yellow up to the edge, the bell smaller.
const square = (scale) => svg.replace(' rx="22"', '').replace('translate(9 7) scale(.82)', `translate(${50 - 50 * scale} ${50 - 50 * scale}) scale(${scale})`);
(async () => {
  const browser = await chromium.launch();
  for (const [name, size, picture] of [['icon-192', 192, svg], ['icon-512', 512, svg], ['maskable-192', 192, square(0.62)], ['maskable-512', 512, square(0.62)], ['apple-180', 180, square(0.74)]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${picture}`);
    await page.screenshot({ path: `${root}icons/${name}.png`, omitBackground: true });
  }
  await browser.close();
})();
