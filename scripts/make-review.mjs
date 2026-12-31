// Makes one PDF per subject with this app's own questions, for a teacher to check (answers and explanations shown).
// Usage: node scripts/make-review.mjs <output folder> [git ref]   (with a ref: only the questions added after it, numbers unchanged;
// needs Playwright; the PDFs are not kept in the repository)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const out = process.argv[2];
if (!out) throw new Error('output folder?');
const since = process.argv[3];
mkdirSync(out, { recursive: true });
const root = new URL('../', import.meta.url);
const SHORT = { matematik: 'MAT', fizik: 'FİZ', fen: 'FEN', sosyal: 'SOS', turkce: 'TÜR', kimya: 'KİM', biyoloji: 'BİY', tarih: 'TAR', inkilap: 'İNK', cografya: 'COĞ', felsefe: 'FEL', din: 'DİN', edebiyat: 'EDB', ingilizce: 'İNG' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const file of readdirSync(new URL('scripts/own/', root)).filter((f) => f.endsWith('.txt'))) {
  const id = file.replace('.txt', '');
  const [grade, slug] = id.split('-');
  const pool = JSON.parse(readFileSync(new URL(`src/questions/${id}.json`, root), 'utf8'));
  const lines = readFileSync(new URL(`scripts/own/${file}`, root), 'utf8').split('\n');
  const inRef = since && execFileSync('git', ['ls-tree', since, `scripts/own/${file}`], { cwd: root, encoding: 'utf8' }) !== ''; // a new file: all of it
  const old = inRef ? (execFileSync('git', ['show', `${since}:scripts/own/${file}`], { cwd: root, encoding: 'utf8' }).match(/^[?TF] /gm) ?? []).length : 0;
  let n = 0, html = '', q = '';
  for (const line of lines) {
    const rest = esc(line.slice(2).trim());
    if (line[0] === '#') {
      if (n < old) continue;
      const [code, theme] = rest.split('@').map((x) => x.trim());
      html += `<h2>${[code, theme ?? pool.outcomes[code]].filter(Boolean).join(' · ')}</h2>`;
    } else if ('?TF'.includes(line[0] ?? '-')) {
      n++;
      q = `<div class="q"><p class="p"><b class="n">${SHORT[slug]}${grade}-${n}</b> ${line[0] === '?' ? '' : '<i>Doğru mu, yanlış mı?</i> '}${rest}</p>`;
      if (line[0] !== '?') q += `<ul><li class="ok">✓ ${line[0] === 'T' ? 'Doğru' : 'Yanlış'}</li></ul>`;
    } else if (line[0] === '=') q += `<ul>${rest.split(' | ').map((o, i) => `<li class="${i ? '' : 'ok'}">${i ? '○' : '✓'} ${o}</li>`).join('')}</ul>`;
    else if (line[0] === '!') q += `<div class="pic">${readFileSync(new URL(`src/pictures/${line.slice(2).split(' | ')[0].trim()}.svg`, root), 'utf8')}</div>`;
    else if (line[0] === '>' && n > old) html += `${q}<p class="e">Açıklama: ${rest}</p><p class="c">☐ Uygun &nbsp;&nbsp; ☐ Düzeltilmeli: ..........................................................................................</p></div>`;
  }
  await page.setContent(`<!doctype html><html lang="tr"><meta charset="utf-8"><style>
    body{font:12.5px/1.45 "DejaVu Sans",sans-serif;color:#222} h1{font-size:20px;margin:0 0 4px} h2{font-size:13px;margin:18px 0 6px;padding:5px 8px;background:#fff1bf;border-left:5px solid #f2b705;break-after:avoid}
    .box{border:1px solid #bbb;border-radius:8px;padding:8px 12px;margin:8px 0} .q{break-inside:avoid;border-bottom:1px solid #ddd;padding:6px 0} p{margin:2px 0}  .pic svg{height:44mm;width:auto;max-width:100%;margin:4px 0 0 12px} .n{color:#a33b00;margin-right:4px}
    ul{list-style:none;margin:3px 0;padding:0 0 0 12px;columns:2} .ok{font-weight:bold;color:#0b6b3a} .e{color:#444} .c{color:#666;margin-top:4px}</style>
    <h1>Zil Çaldı – ${grade}. sınıf ${pool.subject}</h1><p>Soru inceleme listesi · ${n - old} soru${old ? ' · 2. dönem' : ''}</p>
    <div class="box"><b>Nasıl kontrol edilir?</b> Yeşil ve ✓ işaretli seçenek uygulamanın doğru kabul ettiği cevaptır (oyunda seçeneklerin yeri karışır). Lütfen cevaba, açıklamaya ve
    sınıf düzeyine bakın. Hata bulursanız sorunun kodunu yazmanız yeterlidir. Örnek: “${SHORT[slug]}${grade}-${old + 3}: cevap yanlış, doğrusu …”</div>${html}</html>`);
  await page.pdf({ path: `${out}/${grade}-sinif-${slug}.pdf`, format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '13mm', right: '13mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-size:8px;width:100%;text-align:center">${grade}. sınıf ${pool.subject} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>` });
  console.log(id, n);
}
await browser.close();
