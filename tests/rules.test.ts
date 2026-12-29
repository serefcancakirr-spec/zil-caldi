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
