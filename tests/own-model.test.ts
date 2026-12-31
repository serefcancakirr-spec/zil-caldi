// The teacher's own questions: checking the form, the order of the options and mixing with the ready questions.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byTarget, labelOf, ownTargets, prepare, type Pool } from '../src/game-model.ts';
import { reportText } from '../src/report-model.ts';
import { checkDraft, draftOf, emptyDraft, ownList, pickLesson, seedOf, type OwnSaved, changesFor, freePlace, usedPlaces } from '../src/own-model.ts';

const good = { ...emptyDraft(), prompt: '  Ali plays\n\n\n\nfootball. ', options: ['a', ' b ', 'c', 'd'], right: 1 };
test('checking the form', () => {
  const problem = (part: object) => (checkDraft({ ...good, ...part }) as { problem?: string }).problem ?? '';
  assert.match(problem({ prompt: ' ' }), /Soruyu yaz/);
  assert.match(problem({ options: ['a', 'b', 'c', ' '] }), /Dört seçeneği/);
  assert.match(problem({ options: ['a', 'b', 'c', 'a '] }), /aynı/);
  assert.match(problem({ right: null }), /yuvarlağa/);
  assert.match(problem({ prompt: 'x\n'.repeat(9) + 'x' }), /sığmaz/);
  assert.equal(problem({ options: ['m', 'M', 'n', 'N'] }), '', 'capital letters can be the question');
  assert.deepEqual(checkDraft({ ...good, topic: ' Geniş | zaman ' }), { saved: { type: 'mc', prompt: 'Ali plays\n\nfootball.', options: ['b', 'a', 'c', 'd'], topic: 'Geniş zaman' } });
  assert.deepEqual(checkDraft({ ...good, type: 'tf', options: ['', '', '', ''], right: 1, explanation: 'x' }), { saved: { type: 'tf', prompt: 'Ali plays\n\nfootball.', correct: 1, explanation: 'x' } });
  // Opening a saved question and saving it again changes nothing.
  const saved: OwnSaved = { type: 'mc', prompt: 'Soru?', options: ['b', 'a', 'c', 'd'], topic: 'T', at: 5 };
  assert.deepEqual({ ...(checkDraft(draftOf(saved)) as { saved: object }).saved, at: 5 }, saved);
});

const own = (n: number, topic?: string) => seedOf({ type: 'mc', prompt: `own ${n}`, options: ['+', 'x', 'y', 'z'], ...(topic ? { topic } : {}) });
const pool: Pool = { grade: '9', subject: 'İngilizce', themes: ['T'], outcomes: {}, questions: Array.from({ length: 12 }, (_, i) => ({ prompt: `ready ${i}`, options: ['+', 'x', 'y', 'z'], explanation: '', theme: 'T' })) };
test('mixing: own questions first, the rest ready', () => {
  const mine = [own(1), own(2, 'T'), own(3)];
  const names = (...args: Parameters<typeof pickLesson>) => pickLesson(...args).map((q) => q.prompt.split(' ')[0]);
  assert.deepEqual(names('mix', pool, ['T|'], mine, 5), ['own', 'own', 'own', 'ready', 'ready']);
  assert.deepEqual(names('mix', pool, ['T|'], mine, 2), ['own', 'own']);
  assert.deepEqual(names('mix', pool, [], mine, 5), ['own', 'own', 'own']);
  assert.deepEqual(names('own', pool, ['T|'], mine, 5), ['own', 'own', 'own']);
  assert.ok(names('ready', pool, ['T|'], mine, 5).every((n) => n === 'ready'));
  assert.deepEqual(pickLesson('own', pool, [], [own(1), own(2), own(3)], 1, new Set(['own 1', 'own 2'])).map((q) => q.prompt), ['own 3'], 'not played yet comes first');
});

test('an own topic never mixes with a ready theme of the same name', () => {
  const played = [prepare(own(1, 'T'), '9-ingilizce'), prepare(pool.questions[0], '9-ingilizce')];
  assert.equal(played[0].options[played[0].correct], '+');
  const rounds = played.map((q) => ({ a: { c: q.correct, p: 20 } }));
  assert.deepEqual(byTarget(played, rounds).map((r) => r.target).sort(), ['T|', 'T|*']);
  assert.equal(ownTargets(played, rounds, 'a').length, 2);
  assert.deepEqual([labelOf(own(1, 'T'), '9. sınıf İngilizce'), labelOf(own(1), '9. sınıf İngilizce'), labelOf(pool.questions[0], 'x')], ['T · Öğretmenin sorusu', '9. sınıf İngilizce · Öğretmenin sorusu', 'T']);
  assert.deepEqual(prepare(seedOf({ type: 'tf', prompt: 'x', correct: 1 }), '9-ingilizce').options, ['True', 'False']);
});

test('the list: newest first, broken ones left out', () => {
  const q = (at: number): OwnSaved => ({ type: 'tf', prompt: 'abc', correct: 0, at });
  assert.deepEqual(ownList({ '9-tarih': { a: q(1), b: q(3), c: { ...q(2), type: 'mc' } } }, '9-tarih').map((x) => x.id), ['b', 'a']);
  assert.deepEqual(ownList(null, '9-tarih'), []);
});

test('the copied list of reports holds no names or account codes', () => {
  const text = reportText([{ uid: 'SECRET', kind: 'typo', pool: '9-matematik', prompt: 'Soru?', theme: 'Sayılar', note: 'eksik harf', at: 1, place: '9. sınıf Matematik · Sayılar' }]);
  assert.equal(text, 'Zil Çaldı: 1 soru bildirildi. Kontrol edip düzelt.\n\n1) Yazım hatası\nYer: 9. sınıf Matematik · Sayılar (9-matematik)\nSoru: Soru?\nÖğretmenin notu: eksik harf');
});

test('photos: a free place, the same place for a new photo, and nothing left behind', () => {
  const q = { type: 'mc' as const, prompt: 'Soru', options: ['a', 'b', 'c', 'd'], at: 1 };
  const all = { '9-fizik': { k1: { ...q, photo: '1' }, k2: q }, '10-tarih': { k3: { ...q, photo: '3' } } };
  assert.deepEqual([...usedPlaces(all)], ['1', '3']);
  assert.equal(freePlace(all), '2');
  assert.equal(freePlace(null), '1');
  const data = 'data:image/jpeg;base64,AAAA';
  assert.deepEqual(changesFor('u', '9-fizik', 'k2', q, { data }, all), { 'own/u/9-fizik/k2': { ...q, photo: '2' }, 'ownPhotos/u/2': data });
  assert.deepEqual(changesFor('u', '9-fizik', 'k1', q, { data }, all), { 'own/u/9-fizik/k1': { ...q, photo: '1' }, 'ownPhotos/u/1': data }, 'the new photo takes the old place');
  assert.deepEqual(changesFor('u', '9-fizik', 'k1', q, { place: '1' }, all), { 'own/u/9-fizik/k1': { ...q, photo: '1' } }, 'the photo is not written again');
  assert.deepEqual(changesFor('u', '9-fizik', 'k1', q, undefined, all), { 'own/u/9-fizik/k1': q, 'ownPhotos/u/1': null }, 'taken off');
  assert.deepEqual(changesFor('u', '9-fizik', 'k1', null, undefined, all), { 'own/u/9-fizik/k1': null, 'ownPhotos/u/1': null }, 'deleted with its question');
  assert.deepEqual(changesFor('u', '9-fizik', 'k2', null, undefined, all), { 'own/u/9-fizik/k2': null });
  const full = { '9-fizik': Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`k${i}`, { ...q, photo: `${i + 1}` }])) };
  assert.equal(freePlace(full), undefined);
  assert.throws(() => changesFor('u', '9-fizik', 'new', q, { data }, full));
});
