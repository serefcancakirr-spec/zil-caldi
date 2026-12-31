// What students must not be able to do, checked against the real rules file in the emulator.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { get, ref, remove, serverTimestamp, set, update } from 'firebase/database';
import { admin, connect } from './virtual.ts';

const no = (p: Promise<unknown>, why: string) => assert.rejects(p, /permission/i, why);
const CODE = '111222';
const teacher = await connect('teacher-a');
const other = await connect('teacher-b');
const a = await connect();
const b = await connect();
for (const t of [teacher, other]) await admin(`teachers/${t.uid}`, true);
await admin(`games/${CODE}`, null);
after(() => Promise.all([teacher, other, a, b].map((x) => x.stop())));

const g = (who: typeof a, path = '') => ref(who.db, `games/${CODE}${path && `/${path}`}`);
const game = (hostUid: string) => ({ meta: { hostUid, createdAt: serverTimestamp() }, state: { phase: 'lobby', index: -1, count: 2, title: 't', durationMs: 20000 }, host: { questions: [{ correct: 1 }] } });
const open = (index: number, startedAt: unknown = serverTimestamp()) => update(g(teacher, 'state'), { phase: 'question', index, startedAt });

test('only listed teachers open games, and nobody lists or takes over a game', async () => {
  await no(set(g(a), game(a.uid)), 'student opens a game');
  await no(set(g(a, 'state/phase'), 'end'), 'student makes a state');
  await set(g(teacher), game(teacher.uid));
  await no(set(g(other), game(other.uid)), 'another teacher takes the code');
  await no(remove(g(other)), 'another teacher deletes the game');
  await no(get(ref(a.db, 'games')), 'student lists games');
  await no(get(ref(teacher.db, 'games')), 'teacher lists games');
  await no(set(ref(a.db, `teachers/${a.uid}`), true), 'student becomes a teacher');
  await no(set(ref(teacher.db, `teachers/${a.uid}`), true), 'teacher adds a teacher from the app');
});

test('joining: own nickname once, nothing else', async () => {
  await no(set(ref(a.db, `games/999999/players/${a.uid}`), { name: 'Ada', at: serverTimestamp() }), 'game that does not exist');
  await no(set(g(a, `players/${a.uid}`), { name: 'x'.repeat(17), at: serverTimestamp() }), 'long name');
  await no(set(g(a, `players/${a.uid}`), { name: 'Ada', at: 5 }), 'made-up time');
  await no(set(g(a, `players/${a.uid}`), { name: 'Ada', at: serverTimestamp(), score: 9 }), 'extra field');
  await set(g(a, `players/${a.uid}`), { name: 'Ada', at: serverTimestamp() });
  await set(g(b, `players/${b.uid}`), { name: 'Bulut', at: serverTimestamp() });
  await no(set(g(a, `players/${a.uid}`), { name: 'Yeni', at: serverTimestamp() }), 'second name');
  await no(remove(g(a, `players/${b.uid}`)), 'removes a friend');
  await no(get(g(a, 'players')), 'reads the list');
});

test('the answers stay hidden', async () => {
  await no(get(g(a, 'host')), 'host');
  await no(get(g(a)), 'whole game');
  await no(get(g(a, 'answers')), 'all answers');
  await no(get(g(a, `results/${b.uid}`)), 'a friend’s result');
  await get(g(a, 'state'));
  await get(g(a, `results/${a.uid}`));
});

test('answering: once, in time, only the open question, never for someone else', async () => {
  const answer = (who: typeof a, index: number, uid = who.uid, choice: unknown = 1, at: unknown = serverTimestamp()) => set(g(who, `answers/${index}/${uid}`), { choice, at });
  await no(answer(a, 0), 'before the start');
  await open(0);
  await no(answer(a, 1), 'the next question');
  await no(answer(a, 0, b.uid), 'for a friend');
  await no(answer(a, 0, a.uid, 4), 'no such option');
  await no(answer(a, 0, a.uid, 1, 1000), 'pretends to be fast');
  await answer(a, 0);
  await no(answer(a, 0, a.uid, 2), 'changes the answer');
  await no(remove(g(a, `answers/0/${a.uid}`)), 'deletes the answer');
  await open(1, Date.now() - 22000);
  await no(answer(a, 1), 'too late');
  await open(1, Date.now() - 20800);
  await answer(a, 1);
  await update(g(teacher, 'state'), { phase: 'closed', startedAt: serverTimestamp() });
  await no(answer(b, 1), 'after the teacher ended the time');
  await no(set(g(a, `results/${a.uid}`), { total: 99999 }), 'gives points to themselves');
});

test('someone taken out cannot come back; closing deletes everything', async () => {
  await update(g(teacher), { [`players/${b.uid}`]: null, [`banned/${b.uid}`]: true });
  await no(set(g(b, `players/${b.uid}`), { name: 'Bulut', at: serverTimestamp() }), 'comes back');
  await remove(g(teacher));
  assert.equal((await get(g(a, 'state'))).exists(), false);
  await no(set(g(a, `players/${a.uid}`), { name: 'Ada', at: serverTimestamp() }), 'joins a deleted game');
});

test('own questions: only the teacher who wrote them, only complete ones', async () => {
  const fine = { type: 'mc', prompt: 'Soru?', options: ['a', 'b', 'c', 'd'], at: serverTimestamp() };
  const own = (who: typeof a, uid: string, id = 'q1') => ref(who.db, `own/${uid}/9-ingilizce/${id}`);
  await no(set(own(a, a.uid), fine), 'a student writes questions');
  await no(set(own(other, teacher.uid), fine), 'writes for another teacher');
  for (const [why, bad] of Object.entries({ 'three options': { ...fine, options: ['a', 'b', 'c'] }, 'five options': { ...fine, options: ['a', 'b', 'c', 'd', 'e'] }, 'an empty option': { ...fine, options: ['a', '', 'c', 'd'] }, 'a long option': { ...fine, options: ['a', 'b', 'c', 'x'.repeat(81)] }, 'a long prompt': { ...fine, prompt: 'x'.repeat(401) }, 'another type': { ...fine, type: 'x' }, 'an extra field': { ...fine, name: 'x' }, 'no answer': { type: 'tf', prompt: 'Soru', at: serverTimestamp() }, 'a wrong answer number': { type: 'tf', prompt: 'Soru', correct: 2, at: serverTimestamp() } }))
    await no(set(own(teacher, teacher.uid), bad), why);
  await no(set(ref(teacher.db, `own/${teacher.uid}/başka`), { q1: fine }), 'another place');
  await set(own(teacher, teacher.uid), { ...fine, explanation: 'x', topic: 'y' });
  await set(own(teacher, teacher.uid, 'q2'), { type: 'tf', prompt: 'Soru', correct: 1, at: serverTimestamp() });
  await no(get(own(other, teacher.uid)), 'another teacher reads');
  await no(get(own(a, teacher.uid)), 'a student reads');
  await no(get(ref(teacher.db, 'own')), 'reads everyone’s');
  assert.equal(Object.keys((await get(ref(teacher.db, `own/${teacher.uid}/9-ingilizce`))).val()).length, 2);
  // Photos: 50 places, only the teacher's own, only a small JPEG text; the question and its photo are written together.
  const jpeg = 'data:image/jpeg;base64,AAAA';
  const photo = (who: typeof a, uid: string, place = '7') => ref(who.db, `ownPhotos/${uid}/${place}`);
  await no(set(photo(a, a.uid), jpeg), 'a student keeps a photo');
  await no(set(photo(other, teacher.uid), jpeg), 'a photo for another teacher');
  for (const place of ['0', '51', '07', 'x']) await no(set(photo(teacher, teacher.uid, place), jpeg), `place ${place}`);
  for (const bad of ['http://example.com/a.jpg', 'data:image/svg+xml;base64,AAAA', 5, `${jpeg}${'A'.repeat(130000)}`]) await no(set(photo(teacher, teacher.uid), bad), 'not a small JPEG');
  await no(set(own(teacher, teacher.uid), { ...fine, photo: '51' }), 'a place that is not there');
  await update(ref(teacher.db), { [`own/${teacher.uid}/9-ingilizce/q1`]: { ...fine, photo: '50' }, [`ownPhotos/${teacher.uid}/50`]: jpeg });
  await no(get(photo(other, teacher.uid, '50')), 'another teacher sees the photo');
  await no(get(photo(a, teacher.uid, '50')), 'a student sees the photo');
  assert.equal((await get(photo(teacher, teacher.uid, '50'))).val(), jpeg);
  await remove(photo(teacher, teacher.uid, '50'));
  await remove(own(teacher, teacher.uid));
  await remove(own(teacher, teacher.uid, 'q2'));
});

test('reports: a teacher writes one, nobody but the owner reads or deletes', async () => {
  const mine = { uid: teacher.uid, kind: 'typo', pool: '9-tarih', prompt: 'Soru', theme: 'T', at: serverTimestamp() };
  const at = (who: typeof a, id = 'r1') => ref(who.db, `reports/${id}`);
  await no(set(at(a), { ...mine, uid: a.uid }), 'a student reports');
  await no(set(at(other), mine), 'in the name of another teacher');
  for (const bad of [{ ...mine, kind: 'x' }, { ...mine, note: 'x'.repeat(301) }, { ...mine, email: 'x' }, { ...mine, at: 5 }]) await no(set(at(teacher), bad), JSON.stringify(bad).slice(0, 60));
  await set(at(teacher), { ...mine, note: 'n', outcome: 'TAR.9.1.1' });
  await no(set(at(teacher), { ...mine, kind: 'other' }), 'changes a report');
  await no(remove(at(teacher)), 'a teacher deletes');
  await no(get(at(teacher)), 'a teacher reads');
  await no(get(ref(other.db, 'reports')), 'another teacher reads all');
  await admin('reports/r1', null);
});

test('teachers: ask for yourself only, and only the owner decides', async () => {
  const owner = await connect('owner');
  const fresh = await connect('teacher-new');
  await admin('owner', owner.uid);
  await admin(`teachers/${fresh.uid}`, null);
  const mine = { name: 'Yeni Öğretmen', subject: 'Fizik', email: 'teacher-new@example.com', at: serverTimestamp() };
  const ask = (who: typeof a, uid: string, value: unknown) => set(ref(who.db, `requests/${uid}`), value);
  await no(ask(a, a.uid, { ...mine, email: null }), 'a student without an account asks');
  await no(ask(a, a.uid, mine), 'a student uses a teacher’s address');
  await no(ask(fresh, fresh.uid, { ...mine, email: 'mudur@example.com' }), 'someone else’s address');
  await no(ask(fresh, fresh.uid, { ...mine, admin: true }), 'extra field');
  await no(ask(fresh, owner.uid, mine), 'asks for another account');
  await no(ask(teacher, teacher.uid, { ...mine, email: 'teacher-a@example.com' }), 'already on the list');
  await ask(fresh, fresh.uid, mine);
  for (const path of ['requests', 'teachers', 'profiles', 'owner', `requests/${fresh.uid}`]) await no(get(ref(teacher.db, path)), `another teacher reads ${path}`);
  await no(set(ref(teacher.db, `teachers/${fresh.uid}`), true), 'another teacher says yes');
  await no(set(ref(fresh.db, `teachers/${fresh.uid}`), true), 'says yes to themselves');
  await no(set(ref(fresh.db, 'owner'), fresh.uid), 'takes the app over');
  await no(set(ref(owner.db, 'owner'), fresh.uid), 'even the owner changes this only in the console');
  await no(set(ref(owner.db, `requests/${fresh.uid}/name`), 'Başka'), 'the owner rewrites a request');
  assert.equal((await get(ref(owner.db, `requests/${fresh.uid}/email`))).val(), 'teacher-new@example.com');
  await update(ref(owner.db), { [`teachers/${fresh.uid}`]: true, [`profiles/${fresh.uid}`]: { name: 'Yeni Öğretmen', subject: 'Fizik' }, [`requests/${fresh.uid}`]: null });
  assert.equal((await get(ref(fresh.db, `teachers/${fresh.uid}`))).val(), true);
  await update(ref(owner.db), { [`teachers/${fresh.uid}`]: null, [`profiles/${fresh.uid}`]: null });
  await no(set(ref(fresh.db, 'games/333444'), game(fresh.uid)), 'opens a game after being taken out');
  await admin('reports/r2', { uid: teacher.uid, kind: 'typo', pool: 'x', prompt: 'x', theme: 'x', at: 1 });
  assert.ok((await get(ref(owner.db, 'reports'))).exists());
  await remove(ref(owner.db, 'reports/r2'));
  await Promise.all([owner.stop(), fresh.stop()]);
});
