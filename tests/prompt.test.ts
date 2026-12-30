// The question itself (its last sentence) is written bold: src/look.tsx, splitPrompt. The function is cut out of the file because Node cannot run TSX.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/look.tsx', import.meta.url), 'utf8');
const file = `${tmpdir()}/zil-split-${process.pid}.ts`;
writeFileSync(file, source.slice(source.indexOf('export type PromptParts'), source.indexOf('export const Prompt =')));
const { splitPrompt } = (await import(file)) as { splitPrompt: (p: string) => { text: string; root: string; after: string } };

test('the question is found at the end of a text', () => {
  const root = (p: string) => splitPrompt(p).root;
  assert.equal(root('Zeytin ağacı uzun yaşar. Az suyla yetinir. Bu metnin konusu hangisidir?'), 'Bu metnin konusu hangisidir?');
  assert.equal(root('Sorumluluğu Hz. Ömer nasıl göstermiştir?'), 'Sorumluluğu Hz. Ömer nasıl göstermiştir?');
  assert.equal(root('Bu gelişme 19. yüzyılda neyi değiştirmiştir?'), 'Bu gelişme 19. yüzyılda neyi değiştirmiştir?');
  assert.equal(root('“Ey Türk gençliği! Birinci vazifen budur.” sözüyle başlayan metin hangisidir?'), '“Ey Türk gençliği! Birinci vazifen budur.” sözüyle başlayan metin hangisidir?');
  assert.equal(root('Boş yere hangisi gelmelidir?\n“Hava soğuktu. ---- Eve döndük.”'), 'Boş yere hangisi gelmelidir?');
  assert.equal(root('Can: Where is she?\nElif: She is at ____.'), 'Can: Where is she?\nElif: She is at ____.');
});

test('no word of any question is lost', () => {
  const folder = new URL('../src/questions/', import.meta.url);
  let split = 0;
  for (const name of readdirSync(folder).filter((n) => /^\d/.test(n)))
    for (const q of JSON.parse(readFileSync(new URL(name, folder), 'utf8')).questions) {
      const { text, root, after } = splitPrompt(q.prompt);
      assert.equal(text + root + after, q.prompt);
      assert.ok(root.trim().length > 0, q.prompt);
      if (text) split++;
    }
  assert.ok(split > 1500, `${split}`);
});
