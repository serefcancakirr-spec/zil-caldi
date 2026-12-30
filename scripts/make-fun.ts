// Makes src/fun.json from scripts/fun/*.txt (same format as scripts/own-questions.ts; the "theme" there is the level).
// Usage: node scripts/make-fun.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseOwn } from './own-questions.ts';

const TOPICS: Record<string, string> = {
  '1-film-ve-dizi': 'Film ve Dizi', '2-sinema-ve-cizgi-film': 'Türk Sineması ve Çizgi Film', '3-muzik': 'Müzik',
  '4-spor': 'Spor', '5-oyunlar': 'Oyunlar', '6-ilginc-bilgiler': 'İlginç Bilgiler',
};
const folder = new URL('./fun/', import.meta.url);
const all = readdirSync(folder).sort().flatMap((file) =>
  parseOwn(readFileSync(new URL(file, folder), 'utf8'), () => undefined).map(({ theme: level, ...q }) => ({ ...q, theme: TOPICS[file.replace('.txt', '')], level, fun: true })));
writeFileSync(new URL('../src/fun.json', import.meta.url), `${JSON.stringify(all, null, 1)}\n`);
console.log(all.length);
