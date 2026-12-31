// Pasted texts as teachers have them: Word, PDF, WhatsApp, answer keys, five options, broken lines.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkDraft } from '../src/own-model.ts';
import { dropped, findQuestions, markSame, MAX_PASTED, stillTo, toDraft } from '../src/paste-model.ts';

const find = (text: string) => findQuestions(text).found;
const short = (text: string) => find(text).map((q) => [q.no, q.prompt, q.options.join('/'), q.right]);

test('options in a line, under each other, in two columns; a key at the end', () => {
  assert.deepEqual(short(`1. My sister ---- to school.
A) goes   B) go   C) going   D) gone
2) We ---- at home yesterday.
A) were
B) was
C) are
D) is
3. Which one is a subject?
A) Biology\tC) Canteen
B) Library\tD) Garden
4- Soru metni nedir? A) bir B) iki C) üç D) dört

Cevaplar: 1-A 2-A 4-D`), [[1, 'My sister ---- to school.', 'goes/go/going/gone', 0], [2, 'We ---- at home yesterday.', 'were/was/are/is', 0], [3, 'Which one is a subject?', 'Biology/Library/Canteen/Garden', null], [4, 'Soru metni nedir?', 'bir/iki/üç/dört', 3]]);
  for (const key of ['Cevap Anahtarı\n1. B\n2. C', '1-B, 2-C', '1.B 2.C', 'CEVAP ANAHTARI: 1) B 2) C', '1B 2C', 'Cevaplar\n1-B\n2-C'])
    assert.deepEqual(short(`1. Bir mi?\nA) a B) b C) c D) d\n2. İki mi?\nA) a B) b C) c D) d\n${key}`).map((q) => q[3]), [1, 2], key);
});

test('an answer under each question, a tick, an explanation', () => {
  const got = find('1. Soru bir?\na) x\nb) y\nc) z\nd) t\nCevap: C\nAçıklama: Çünkü z\nböyledir.\n2. Soru iki?\nA) x B) y ✓ C) z D) t\n3. Soru üç?\nA. x\nB. y\nC. z\nD. t\nDoğru cevap: D\n4. Soru dört? (Cevap: A)\nA) x B) y C) z D) t');
  assert.deepEqual(got.map((q) => q.right), [2, 1, 3, 0]);
  assert.equal(got[0].explanation, 'Çünkü z böyledir.');
  assert.deepEqual([got[1].options, got[3].prompt], [['x', 'y', 'z', 't'], 'Soru dört?']);
  const tf = find('1. Güneş bir yıldızdır.\nCevap: Doğru\n2. Ay bir yıldızdır.\nCevap: Yanlış');
  const loud = find('1. GÜNEŞ BİR YILDIZDIR.\nCEVAP: YANLIŞ\nAÇIKLAMA: BİR YILDIZDIR')[0];
  assert.deepEqual([loud.type, loud.right, loud.explanation], ['tf', 1, 'BİR YILDIZDIR']);
  assert.deepEqual(tf.map((q) => [q.type, q.right, stillTo(q)]), [['tf', 0, ''], ['tf', 1, '']]);
});

test('numbers and letters inside a question do not cut it', () => {
  const got = find(`5. Osmanlı Devleti ile ilgili aşağıdaki gelişmelerden hangisi
19. yüzyılda yaşanmıştır?
I. Tanzimat Fermanı
II. Islahat Fermanı
A) Yalnız I B) Yalnız II
C) I ve II D) Hiçbiri
6. Sıralama hangisidir?
1. Ekmek
2. Su
3. Tuz
A) 1-2-3 B) 3-2-1 C) 2-1-3 D) 1-3-2
7. ABC üçgeninde (A) noktası ve A. Kaya'nın çizdiği doğru için hangisi doğrudur? 3.5 cm verilmiştir.
A) 1.5 B) 2.5 C) 3.5 D) 4.5
Cevaplar 5-C 6-A 7-B`);
  assert.deepEqual(got.map((q) => [q.no, q.right, q.options.length]), [[5, 2, 4], [6, 0, 4], [7, 1, 4]]);
  assert.equal(got[0].prompt, 'Osmanlı Devleti ile ilgili aşağıdaki gelişmelerden hangisi 19. yüzyılda yaşanmıştır?\nI. Tanzimat Fermanı\nII. Islahat Fermanı');
  assert.equal(got[1].prompt, 'Sıralama hangisidir?\n1. Ekmek\n2. Su\n3. Tuz');
  assert.match(got[2].prompt, /3\.5 cm verilmiştir\.$/);
  assert.deepEqual(got[1].options, ['1-2-3', '3-2-1', '2-1-3', '1-3-2']);
});

test('text broken over lines, dialogues, bold stars, two tests one after the other, no numbers at all', () => {
  const [a] = find('1. Doğal kaynakların bilinçsizce kullanılması sonucunda ortaya çıkan\nçevre sorunlarından biri hangisidir?\nA) Uzun bir seçenek alt satıra da\ngeçebilir B) y C) z D) t');
  assert.equal(a.prompt, 'Doğal kaynakların bilinçsizce kullanılması sonucunda ortaya çıkan çevre sorunlarından biri hangisidir?');
  assert.equal(a.options[0], 'Uzun bir seçenek alt satıra da geçebilir');
  assert.equal(find('1. *Ayşe: Where are you from?*\nTom: ----\nA) *x* B) y C) z D) t')[0].prompt, 'Ayşe: Where are you from?\nTom: ----');
  const one = '1. Bir?\nA) a B) b C) c D) d\n2. İki?\nA) a B) b C) c D) d\n';
  assert.deepEqual(find(`${one}Cevaplar: 1-A 2-B\n\n${one}Cevaplar: 1-C 2-D`).map((q) => q.right), [0, 1, 2, 3]);
  assert.deepEqual(short('Bir mi?\nA) a\nB) b\nC) c\nD) d\nCevap: B\n\nİki mi?\nA) a\nB) b\nC) c\nD) d'), [[1, 'Bir mi?', 'a/b/c/d', 1], [2, 'İki mi?', 'a/b/c/d', null]]);
  assert.deepEqual(find('Merhaba arkadaşlar').map(stillTo), ['Seçenekler bulunamadı']);
  assert.deepEqual(find('  \n '), []);
});

test('five options: the last wrong one goes', () => {
  const [a, b, c] = find('1. Bir?\nA) a B) b C) c D) d E) e\nCevap: B\n2. İki?\nA) a B) b C) c D) d E) e\nCevap: E\n3. Üç?\nA) a B) b C) c D) d E) e');
  assert.deepEqual([dropped(a), dropped(b), dropped(c)], [4, 3, -1]);
  assert.deepEqual([toDraft(b, 'T').options, toDraft(b, 'T').right], [['a', 'b', 'c', 'e'], 3]);
  assert.equal(stillTo(c), 'Doğru cevaba dokun');
  assert.deepEqual((checkDraft(toDraft(b, 'T')) as { saved: { options: string[]; topic: string } }).saved.options, ['e', 'a', 'b', 'c']);
});

test('what must be looked at first', () => {
  const say = (prompt: string, options = 'A) a B) b C) c D) d') => stillTo(find(`1. ${prompt}\n${options}\nCevap: A`)[0]);
  assert.equal(say('Altı çizili sözcüğün anlamı nedir?'), 'Altı çizili yazı alınamadı');
  assert.equal(say('Yukarıdaki grafiğe göre hangisi doğrudur?'), 'Resim ya da tablo gerekebilir');
  assert.equal(say('Şekildeki devrede ne olur?'), 'Resim ya da tablo gerekebilir');
  assert.equal(say('AŞAĞIDAKİ ALTI ÇİZİLİ SÖZCÜK NEDİR?'), 'Altı çizili yazı alınamadı');
  assert.equal(say('Tablo yapan sanatçıya ne denir?'), '');
  assert.equal(say('Üç seçenekli?', 'A) a B) b C) c'), '3 seçenek var, dört olmalı');
  assert.match(say('Aynı?', 'A) a B) a C) c D) d'), /aynı/);
  assert.match(say('x'.repeat(420)), /sığmaz/);
  const text = '1. Bir?\nA) a B) b C) c D) d\nCevap: A\n2. bir?\nA) a B) b C) c D) d\nCevap: A';
  assert.deepEqual(markSame(find(text), []).map((q) => q.doubt), ['', 'same']);
  assert.deepEqual(markSame(find(text), [{ id: 'x', type: 'mc', prompt: 'Bir?', options: ['a', 'b', 'c', 'd'], at: 1 }]).map(stillTo), ['Bu soru sende var', 'Bu soru sende var']);
  const many = findQuestions(Array.from({ length: 45 }, (_, i) => `${i + 1}. Soru ${i}?\nA) a B) b C) c D) d`).join('\n'));
  assert.deepEqual([many.found.length, many.more], [MAX_PASTED, 5]);
});

test('every ready question can be read back from plain text', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const dir = new URL('../src/questions/', import.meta.url), bare = (s?: string) => s?.replace(/\s+/g, '');
  type Q = { type?: string; prompt: string; options: string[] };
  const all = readdirSync(dir).filter((f) => f !== 'index.json').flatMap((f) => (JSON.parse(readFileSync(new URL(f, dir), 'utf8')).questions as Q[]).filter((q) => q.type !== 'tf'));
  for (const style of ['row', 'under']) {
    const bad: string[] = [];
    for (let i = 0; i < all.length; i += 40) {
      const part = all.slice(i, i + 40), right = part.map((_, k) => (k * 3 + 1) % 4);
      const text = part.map((q, k) => {
        const o = [...q.options];
        [o[0], o[right[k]]] = [o[right[k]], o[0]];
        return `${k + 1}. ${q.prompt}\n${o.map((x, n) => `${'ABCD'[n]}) ${x}`).join(style === 'row' ? '   ' : '\n')}${style === 'under' ? `\nCevap: ${'ABCD'[right[k]]}` : ''}`;
      });
      const got = find(text.join('\n') + (style === 'row' ? `\nCEVAP ANAHTARI\n${right.map((r, k) => `${k + 1}-${'ABCD'[r]}`).join(' ')}` : ''));
      part.forEach((q, k) => {
        if (got.length !== part.length || bare(got[k].prompt) !== bare(q.prompt) || got[k].options.length !== 4 || bare(got[k].options[got[k].right ?? 9]) !== bare(q.options[0])) bad.push(q.prompt);
      });
    }
    assert.deepEqual(bad, [], style);
  }
});
