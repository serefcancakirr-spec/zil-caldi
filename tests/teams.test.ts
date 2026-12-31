// The team race: teams of equal size, averages on the board, the own team on the phone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onValue, ref, serverTimestamp, set } from 'firebase/database';
import { crowd, errors, open, shot } from './browser.ts';
import { admin, connect, peek } from './virtual.ts';

const PLAYERS = ['Kuzey', 'Limon', 'Roket', 'Kaplan', 'Bulut', 'Çınar', 'Yıldız', 'Penguen', 'Zeytin'];

test('a game with three teams', { timeout: 90000 }, async () => {
  const { uid, stop } = await connect('takim');
  await stop();
  await admin(`teachers/${uid}`, true);
  const teacher = await open('', 800, 1200);
  await teacher.evaluate(() => localStorage.setItem('test-teacher', 'takim'));
  await teacher.getByRole('link', { name: 'Öğretmen girişi' }).click();
  await teacher.getByRole('button', { name: 'Google ile gir' }).click();
  await teacher.getByRole('button', { name: '9. sınıf' }).click();
  await teacher.getByRole('button', { name: 'Matematik' }).click();
  await teacher.getByRole('checkbox', { name: /Sayılar/ }).check();
  await teacher.getByRole('button', { name: '5', exact: true }).click();
  assert.equal(await teacher.getByRole('button', { name: 'Kapalı' }).getAttribute('aria-pressed'), 'true', 'off unless chosen');
  await teacher.getByRole('button', { name: '3 takım' }).click();
  await shot(teacher, 't1-ogretmen-takim');
  await teacher.getByRole('button', { name: 'Oyunu aç' }).click();
  const code = (await teacher.locator('.code-big').innerText()).replace(/\D/g, '');

  const board = await open(`tahta/${code}`, 1280, 720);
  await board.getByRole('button', { name: 'Tahtayı aç' }).click();
  await board.getByText('Pergel').waitFor({ state: 'detached' });
  await board.getByText('Cetvel').waitFor();
  const phone = await open(`oyna/${code}`, 360, 640);
  await phone.getByLabel('Takma adın').fill('Papatya');
  await phone.getByRole('button', { name: 'Katıl' }).click();
  await phone.getByText('Takım arkadaşların birazdan gelir.').waitFor();
  const others = await Promise.all(PLAYERS.map(() => connect()));
  crowd.push(...others);
  for (const [i, c] of others.entries()) {
    await set(ref(c.db, `games/${code}/players/${c.uid}`), { name: PLAYERS[i], at: serverTimestamp() });
    let done = -1;
    onValue(ref(c.db, `games/${code}/state`), (snap) => {
      const s = snap.val();
      if (s?.phase !== 'question' || done === s.index) return;
      done = s.index;
      void set(ref(c.db, `games/${code}/answers/${s.index}/${c.uid}`), { choice: (i + s.index) % s.question.options.length, at: serverTimestamp() });
    });
  }
  await board.getByText('10 kişi hazır').waitFor();
  const sizes = () => board.locator('.b-lobby-teams .size').allInnerTexts();
  assert.deepEqual(await sizes(), ['4 kişi', '3 kişi', '3 kişi']);
  await phone.getByText(/^Takım arkadaşların: \S+, \S+, \S+$/).waitFor();
  await shot(board, 't2-tahta-lobi');
  await shot(phone, 't3-ogrenci-takim');

  await teacher.getByRole('button', { name: 'Zili çal, başlat' }).click();
  await phone.locator('.choices').waitFor();
  await teacher.reload(); // the teams are still known after a refresh
  const keys = (await peek(`games/${code}/host/questions`)) as { correct: number }[];
  const check = async () => {
    const [results, teamOf, state] = [await peek(`games/${code}/results`), await peek(`games/${code}/host/teams`), await peek(`games/${code}/state`)];
    for (const row of state.teamRows as { team: number; points: number }[]) {
      const mine = Object.keys(teamOf).filter((id) => teamOf[id] === row.team).map((id) => results[id].total as number);
      assert.ok(Math.abs(row.points - mine.reduce((a, b) => a + b, 0) / mine.length) <= 0.051, JSON.stringify([row, mine]));
    }
    return state;
  };
  for (let i = 0; i < 5; i++) {
    await phone.getByText(`Soru ${i + 1} / 5`).waitFor();
    await phone.locator('.tile').nth(keys[i].correct).click();
    await phone.getByText(/^Takımın \d\. sırada · /).waitFor();
    if (i === 0) await shot(phone, 't4-ogrenci-dogru');
    await teacher.getByRole('button', { name: i < 4 ? 'Sıralamayı göster' : 'Kazananları göster' }).click();
    if (i === 4) break;
    await board.getByRole('heading', { name: 'Takımlar' }).waitFor();
    assert.equal(await board.locator('li').count(), 3);
    if (i === 0) {
      assert.equal((await check()).top, undefined, 'only the teams during the game');
      await shot(board, 't5-tahta-takimlar');
    }
    await teacher.getByRole('button', { name: 'Sonraki soru' }).click();
  }
  await board.getByText(/^(Kazanan takım|Kazananlar): /).waitFor();
  await board.getByText(/^En çok puan toplayanlar: Papatya \d+ · /).waitFor();
  assert.equal((await check()).top.length, 3);
  await shot(board, 't6-tahta-kazanan');
  await phone.locator('.score').getByText('Takımın').waitFor();
  await shot(phone, 't7-ogrenci-son');
  await teacher.locator('[data-testid=team-rows]').waitFor();
  await shot(teacher, 't8-ogretmen-son');

  // Forty long nicknames still fit on the board, with two and with four teams.
  const long = Array.from({ length: 40 }, (_, i) => `Uzun takma ad ${i + 10}`);
  for (const teams of [2, 4]) {
    await admin('games/666666', { meta: { hostUid: uid }, state: { phase: 'lobby', index: -1, count: 10, title: '11. sınıf Din Kültürü ve Ahlak Bilgisi', teams }, lobby: { names: long } });
    await board.goto(board.url().replace(/tahta\/\d+|tahta.*/, 'tahta/666666'));
    await board.getByRole('button', { name: 'Tahtayı aç' }).click();
    await board.getByText('40 kişi hazır').waitFor();
    await admin('games/666666/lobby/teams', long.map((_, i) => i % teams)); // the names can come a moment before the teams
    await board.getByText(`${40 / teams} kişi`, { exact: true }).first().waitFor();
    await board.waitForTimeout(200);
    await shot(board, `t9-tahta-kalabalik-${teams}`);
    await board.goto(board.url().replace('666666', ''));
  }
  await teacher.getByRole('button', { name: 'Oyunu kapat ve sil' }).click();
  await phone.getByText('Oyun kapandı').waitFor();
  assert.deepEqual(errors, []);
});
