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
  await Promise.all([owner.stop(), fresh.stop()]);
});
