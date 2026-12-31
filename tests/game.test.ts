// A whole game: the teacher's tablet, the board and two phones in real browsers, plus 28 virtual students.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { onValue, ref, serverTimestamp, set } from 'firebase/database';
import { crowd, errors, open, scan, shot, type Page } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

test('a game with 30 students', { timeout: 180000 }, async () => {
  const teacher = await open('ogretmen', 800, 1200);
  await teacher.getByRole('button', { name: 'Google ile gir' }).click();
  const { uid, stop } = await connect('teacher');
  await stop();
  await admin(`teachers/${uid}`, true);
  // The QR code that students use without a game.
  await teacher.getByText('Öğrencilere çalışma karekodu ver').click();
  assert.ok((await scan(teacher, '.qr'))?.endsWith('/#/calis'));
  await shot(teacher, '0-ogretmen-karekod');
  const [file] = await Promise.all([teacher.waitForEvent('download'), teacher.getByRole('link', { name: 'Karekodu indir' }).click()]);
  assert.equal(file.suggestedFilename(), 'zil-caldi-karekod.png');
  await teacher.getByRole('button', { name: '9. sınıf' }).click();
  await teacher.getByRole('button', { name: 'Matematik' }).click();
  await teacher.getByRole('checkbox', { name: /Sayılar/ }).check();
  await teacher.getByText('Öğrenme çıktıları (').first().click();
  await shot(teacher, '1-ogretmen-secim');
  await teacher.getByRole('button', { name: '5', exact: true }).click();
  await teacher.getByRole('checkbox', { name: 'Araya eğlence sorusu koy' }).check();
  assert.equal(await teacher.getByRole('button', { name: 'Zor', exact: true }).getAttribute('aria-pressed'), 'true', 'grade 9: hard');
  await shot(teacher, '1b-ogretmen-eglence');
  await teacher.getByRole('button', { name: 'Oyunu aç' }).click();
  const code = (await teacher.locator('.code-big').innerText()).replace(/\D/g, '');
  assert.match(code, /^\d{6}$/);
  assert.ok(await teacher.getByRole('button', { name: 'Zili çal' }).isDisabled(), 'nobody joined yet');

  const board = await open('tahta', 1280, 720);
  await board.getByLabel('Öğretmenin tabletindeki kod').fill(code);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await board.getByText('İlk katılan sen ol!').waitFor();

  const join = async (page: Page, name: string, then = /Hoş geldin/) => {
    await page.getByLabel('Oyun kodu').fill(code);
    await page.getByLabel('Takma adın').fill(name);
    await page.getByRole('button', { name: 'Katıl' }).click();
    await page.getByText(then).waitFor();
  };
  const p1 = await open('', 390, 844), p2 = await open(`oyna/${code}`, 360, 640);
  await p1.getByLabel('Oyun kodu').waitFor();
  await shot(p1, '2-ogrenci-katil');
  await p1.getByLabel('Oyun kodu').fill('000001');
  await p1.getByLabel('Takma adın').fill('Papatya');
  await p1.getByRole('button', { name: 'Katıl' }).click();
  await p1.getByText('Bu kodla açık bir oyun yok').waitFor();
  await join(p1, 'Papatya');
  await join(p2, 'papatya');
  await p2.getByText('Hoş geldin, papatya 2!').waitFor();

  // 28 virtual students: they answer a random option 0.2–2 s after each question.
  const NAMES = ['Kuzey', 'Limon', 'Roket', 'Kaplan', 'Bulut', 'Çınar', 'Yıldız', 'Penguen', 'Zeytin', 'Mavi', 'Tostçu', 'Kedi', 'Atom', 'Sincap', 'Fırtına', 'Kiraz', 'Panda', 'Şimşek', 'Portakal', 'Gece', 'Robot', 'Kaktüs', 'Balina', 'Turp', 'Uçurtma', 'Simit', 'Lale', 'Çıkarılacak'];
  crowd.push(...(await Promise.all(NAMES.map(() => connect()))));
  let refused = 0;
  await Promise.all(crowd.map(async (c, i) => {
    await set(ref(c.db, `games/${code}/players/${c.uid}`), { name: NAMES[i], at: serverTimestamp() });
    let done = -1;
    onValue(ref(c.db, `games/${code}/state`), (snap) => {
      const s = snap.val();
      if (s?.phase !== 'question' || done === s.index || i === 27) return;
      done = s.index;
      setTimeout(() => void set(ref(c.db, `games/${code}/answers/${s.index}/${c.uid}`), { choice: Math.floor(Math.random() * s.question.options.length), at: serverTimestamp() }).catch(() => refused++), 200 + Math.random() * 1800);
    });
  }));
  await board.getByText('30 kişi hazır').waitFor();
  await shot(board, '3-tahta-lobi');
  // The QR code on the board really opens this game.
  assert.ok((await scan(board, '.b-code img'))?.endsWith(`/#/oyna/${code}`));
  await teacher.getByText('Karekodu burada göster').click();
  assert.ok((await scan(teacher, '.qr'))?.endsWith(`/#/oyna/${code}`));
  await teacher.getByRole('button', { name: 'Çıkarılacak, oyundan çıkar' }).click();
  await teacher.getByRole('button', { name: 'Çıkarılacak çıksın' }).click();
  await board.getByText('29 kişi hazır').waitFor();
  await shot(teacher, '4-ogretmen-lobi');

  const host = async () => (await peek(`games/${code}/host/questions`)) as Array<{ correct: number; options: string[] }>;
  const keys = await host();
  await teacher.getByRole('button', { name: 'Zili çal, başlat' }).click();
  await p1.locator('.choices').waitFor();
  await board.locator('.b-tiles').waitFor();
  assert.equal(JSON.stringify(await peek(`games/${code}/state`)).includes('correct'), false, 'the answer is not sent while the question is open');
  await shot(p2, '5-ogrenci-soru');
  await shot(board, '6-tahta-soru');
  await p1.locator('.tile').nth(keys[0].correct).click();
  await p1.getByText('Cevabın alındı').waitFor();
  await shot(p1, '5b-ogrenci-secti');
  assert.ok(await p1.locator('.tile').first().isDisabled());

  // Leaving by mistake: the phone asks first, and a student who leaves comes back with the same name.
  await p1.evaluate(() => history.back());
  await p1.getByText('Oyundan çıkmak istiyor musun?').waitFor();
  await p1.getByRole('button', { name: 'Hayır, devam et' }).click();
  await p1.getByText('Cevabın alındı').waitFor();
  await shot(p1, '5b-ogrenci-secti');
  await p1.getByRole('button', { name: 'Geri', exact: true }).click();
  await p1.getByRole('button', { name: 'Evet, çık' }).click();
  await join(p1, 'Papatya', /Cevabın alındı/);
  // The teacher's arrow asks too, and the game stays.
  await teacher.getByRole('button', { name: 'Geri', exact: true }).click();
  await shot(teacher, '6b-ogretmen-cikis');
  await teacher.getByRole('button', { name: 'Hayır, devam et' }).click();

  // The phone is refreshed in the middle: same name, answer kept.
  await p1.reload();
  await p1.getByText('Cevabın alındı').waitFor();
  await shot(p1, '5b-ogrenci-secti');
  // The teacher's tablet is refreshed in the middle: the game goes on.
  await teacher.reload();
  await teacher.getByRole('button', { name: 'Süreyi bitir' }).waitFor();
  await p2.locator('.tile').nth((keys[0].correct + 1) % keys[0].options.length).click();
  // Everybody has answered: the time ends by itself.
  await p1.getByText('Doğru ✓').waitFor({ timeout: 10000 });
  await p2.getByText('Bu sefer olmadı').waitFor();
  await board.getByText(/^Doğru cevap:/).waitFor();
  await shot(p1, '7-ogrenci-dogru');
  await shot(p2, '8-ogrenci-yanlis');
  await shot(board, '9-tahta-dogru-cevap');
  await teacher.getByRole('button', { name: 'Sıralamayı göster' }).click();
  await board.getByText('Tahtaya kalkanlar').waitFor();
  assert.equal(await board.locator('li').count(), 5);
  await shot(board, '10-tahta-ilk-bes');

  // Question 2: phone 1 loses its connection, answers late; phone 2 does nothing; the teacher ends the time.
  await teacher.getByRole('button', { name: 'Sonraki soru' }).click();
  await board.getByText('Soru 2 / 5').waitFor();
  await p1.context().setOffline(true);
  await board.getByText(/29 kişiden 27 cevap/).waitFor({ timeout: 10000 });
  await teacher.getByRole('button', { name: 'Süreyi bitir' }).click();
  await p2.getByText('Süre yetmedi').waitFor();
  await p1.context().setOffline(false);
  await p1.getByText('Süre yetmedi').waitFor({ timeout: 40000 });
  await teacher.getByRole('button', { name: 'Sıralamayı göster' }).click();

  for (let i = 2; i < 5; i++) {
    await teacher.getByRole('button', { name: 'Sonraki soru' }).click();
    await p1.getByText(`Soru ${i + 1} / 5`).waitFor();
    await p1.locator('.tile').nth(keys[i].correct).click();
    await p2.locator('.tile').nth(keys[i].correct).click();
    await p1.getByText('Doğru ✓').waitFor({ timeout: 10000 });
    await teacher.getByRole('button', { name: 'Sıralamayı göster' }).click();
  }
  // After the fifth lesson question comes a fun question: no points, not in the class results.
  await board.getByText('5 soru bitti, sırada eğlence molası').waitFor();
  const before = (await peek(`games/${code}/results`)) as Record<string, { total: number }>;
  await teacher.getByRole('button', { name: 'Eğlence molası' }).click();
  await p1.getByText('Eğlence molası · puan yok').waitFor();
  await shot(board, '10b-tahta-eglence');
  await shot(p1, '10c-ogrenci-eglence');
  await p2.getByText('Eğlence molası · puan yok').waitFor();
  await shot(p2, '10e-ogrenci-eglence-dar');
  await p1.locator('.tile').nth(keys[5].correct).click();
  await p2.locator('.tile').nth(keys[5].correct).click();
  await p1.getByText('Bu soru eğlence içindi, puan yok.').waitFor({ timeout: 10000 });
  await shot(p1, '10d-ogrenci-eglence-dogru');
  const after = (await peek(`games/${code}/results`)) as Record<string, { total: number }>;
  for (const who of Object.keys(before)) assert.equal(after[who].total, before[who].total);
  await teacher.getByRole('button', { name: 'Kazananları göster' }).click();
  await board.getByText('Tebrikler!').waitFor();
  assert.equal(await board.locator('li').count(), 3);
  await shot(board, '11-tahta-kazananlar');
  await p1.getByText(/oldun!|Oyun bitti!/).waitFor();
  assert.equal(await p1.locator('.score strong').first().innerText().then((t: string) => t.endsWith('/ 29')), true);
  await p1.getByRole('link', { name: 'Tek başına çalış' }).waitFor();
  await shot(p1, '12-ogrenci-son');
  // Each phone shows its own result per outcome, next to the class.
  const own = (await peek(`games/${code}/results`)) as Record<string, { poolId: string; targets: { target: string; name: string; right: number; of: number; classRight: number; classAnswered: number }[] }>;
  for (const one of Object.values(own)) assert.equal(one.targets.reduce((n, t) => n + t.of, 0), 5);
  await p1.getByText('Öğrenme çıktılarına göre sonucun').waitFor();
  await p1.getByText(/^Sen: 1 soruda 0 doğru$|^Sen: 2 soruda 1 doğru$/).first().waitFor();
  await p1.getByText(/^Sınıf: \d+ cevaptan \d+ doğru$/).first().waitFor();
  await teacher.getByText('Öğrenme çıktılarına göre sınıf').waitFor();
  assert.match(await teacher.locator('[data-testid=targets]').innerText(), /MAT\.9\.1\.\d/);
  assert.equal(await teacher.getByText(/^(Film ve Dizi|Müzik|Spor|Oyunlar|İlginç Bilgiler|Türk Sineması)/).count(), 0);
  await shot(teacher, '13-ogretmen-rapor');
  // The class result as a PDF: the sheet alone, without nicknames; the window for it stays open meanwhile.
  await teacher.evaluate(() => Object.assign(window, { print: () => document.body.setAttribute('data-printed', document.title) }));
  await teacher.getByRole('button', { name: 'Sonucu PDF yap' }).click();
  await teacher.getByLabel('Sınıf ya da not (istersen)').fill('9-A, 1. tekrar');
  await shot(teacher, '13b-pdf-penceresi');
  await teacher.getByRole('button', { name: 'PDF sayfasını aç' }).click();
  assert.match((await teacher.getAttribute('body', 'data-printed')) ?? '', /^Zil Çaldı - 9\. sınıf Matematik - \d+ \S+ \d{4}$/);
  await teacher.pdf({ path: new URL('./out/sonuc.pdf', import.meta.url).pathname, preferCSSPageSize: true });
  await teacher.emulateMedia({ media: 'print' });
  assert.equal(await teacher.getByRole('button', { includeHidden: false }).count(), 0, 'only the sheet is printed');
  const sheet = (await teacher.locator('.paper').innerText()) as string;
  assert.match(sheet, /9-A, 1\. tekrar · /);
  assert.match(sheet, /29\s+oyuncu/);
  assert.match(sheet, /\b5\s+soru/, 'fun questions do not count');
  assert.match(sheet, /MAT\.9\.1\.\d/);
  assert.match(sheet, /Tekrar edilmeli/);
  assert.match(sheet, /En çok yanlış yapılan sorular/);
  const nicknames = Object.values((await peek(`games/${code}/host/names`)) as Record<string, string>);
  assert.ok(nicknames.length === 29 && nicknames.every((name) => !sheet.includes(name)), 'no nicknames');
  await teacher.emulateMedia({ media: 'screen' });
  await teacher.getByRole('button', { name: 'Kapat', exact: true }).click();
  assert.equal(await teacher.locator('.paper').count(), 0);
  assert.equal(await teacher.title(), 'Zil Çaldı');

  // The database agrees: totals are the sum of the graded rounds, and no answer was refused.
  const game = await peek(`games/${code}`);
  for (const [who, result] of Object.entries(game.results as Record<string, { total: number }>)) {
    const sum = Object.values(game.host.graded as Record<string, { p: number }>[]).reduce((n, round) => n + ((round as never)?.[who]?.['p'] ?? 0), 0);
    assert.equal(result.total, sum);
  }
  assert.equal(refused, 0);
  await teacher.getByRole('button', { name: 'Oyunu kapat ve sil' }).click();
  await teacher.getByText('Yeni oyun').waitFor();
  await p1.getByText('Oyun kapandı').waitFor();
  await shot(p1, '14-ogrenci-kapandi');
  // The closed game's result stays on the phone and leads to practising that outcome alone.
  const code1 = (await p1.locator('.own-target strong').first().innerText()).trim();
  assert.match(code1, /^MAT\.9\.1\.\d$/);
  await p1.getByRole('link', { name: `Bu çıktıyı çalış: ${code1}` }).click();
  await p1.getByText(/^Soru 1 \/ \d+$/).waitFor();
  const maths = JSON.parse(readFileSync(new URL('../src/questions/9-matematik.json', import.meta.url), 'utf8')).questions as { prompt: string; outcome: string }[];
  const rounds = Number((await p1.locator('.brand-right').innerText()).split('/')[1]);
  for (let i = 0; i < rounds; i++) {
    await p1.getByText(`Soru ${i + 1} / ${rounds}`).waitFor();
    const prompt = await p1.locator('.prompt').evaluate((e: HTMLElement) => e.textContent);
    assert.ok(maths.some((q) => q.prompt === prompt && q.outcome === code1), `${prompt} is not ${code1}`);
    await p1.locator('.tile').first().click();
    await p1.getByRole('button', { name: i === rounds - 1 ? 'Sonucumu göster' : 'Sıradaki soru' }).click();
  }
  await p1.getByText(`9. sınıf Matematik · ${code1}`).waitFor();
  await shot(p1, '15-ogrenci-cikti-calisma');
  await p1.getByRole('link', { name: 'Oyun sonucuma dön' }).click();
  await p1.getByText('Öğrenme çıktılarına göre sonucun').waitFor();
  await p1.getByRole('link', { name: 'Başka oyuna katıl' }).waitFor();
  await p1.getByRole('link', { name: 'Tek başına çalış' }).click();
  await p1.getByRole('heading', { name: 'Tek başına çalış' }).waitFor();
  assert.equal(await peek(`games/${code}`), null, 'everything is deleted');
  assert.equal(await peek(`hosts/${uid}`), null);
  assert.deepEqual(errors, []);
});
