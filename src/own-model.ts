// A teacher's own questions, kept under own/<uid>/<pool>/<id>. Pure rules: reading, checking and mixing them into a game.
import { NO_TOPIC, pickQuestions, targetOf, type Pool, type SeedQuestion } from './game-model.ts';

export const LIMITS = { prompt: 400, lines: 8, option: 80, explanation: 250, topic: 50 };
/** A teacher can keep 50 photos: places 1 to 50 (the database rules know no other), each a JPEG text of at most this length. */
export const PHOTOS = 50, PHOTO_MAX = 130000;
/** mc: four options, the first one is correct. tf: `correct` 0 = Doğru, 1 = Yanlış, no options. */
export type OwnSaved = { type: 'mc' | 'tf'; prompt: string; options?: string[]; correct?: 0 | 1; explanation?: string; topic?: string; photo?: string; at: number };
export type OwnQuestion = OwnSaved & { id: string };
export type OwnAll = Record<string, Record<string, OwnSaved>>;
/** What is on the form: `right` = the option marked as correct (tf: 0 Doğru, 1 Yanlış). */
export type Draft = { type: 'mc' | 'tf'; prompt: string; options: string[]; right: number | null; explanation: string; topic: string; photo?: DraftPhoto };
/** Saved already (`place`) or new (`data`). */
export type DraftPhoto = { place: string } | { data: string };

export const emptyDraft = (type: Draft['type'] = 'mc', topic = ''): Draft => ({ type, prompt: '', options: ['', '', '', ''], right: null, explanation: '', topic });
export const draftOf = (q: OwnSaved): Draft => ({ type: q.type, prompt: q.prompt, options: q.type === 'mc' ? [...q.options!] : ['', '', '', ''], right: q.type === 'mc' ? 0 : (q.correct ?? 0), explanation: q.explanation ?? '', topic: q.topic ?? '', ...(q.photo ? { photo: { place: q.photo } } : {}) });

const line = (s: string) => s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
const text = (s: string) => s.split('\n').map(line).join('\n').replace(/\n{3,}/g, '\n\n').trim();

/** The question to save, or what is still missing. */
export const checkDraft = (draft: Draft): { saved: Omit<OwnSaved, 'at'> } | { problem: string } => {
  const prompt = text(draft.prompt), options = draft.options.map(line);
  if (prompt.length < 3) return { problem: 'Soruyu yaz.' };
  if (prompt.length > LIMITS.prompt || prompt.split('\n').length > LIMITS.lines) return { problem: `Soru tahtaya sığmaz: en çok ${LIMITS.prompt} harf ve ${LIMITS.lines} satır olsun.` };
  if (draft.type === 'mc') {
    if (options.some((o) => !o)) return { problem: 'Dört seçeneği de yaz.' };
    if (options.some((o) => o.length > LIMITS.option)) return { problem: `Bir seçenek en çok ${LIMITS.option} harf olabilir.` };
    if (new Set(options).size < 4) return { problem: 'İki seçenek aynı. Birini değiştir.' };
  }
  if (draft.right === null) return { problem: draft.type === 'mc' ? 'Doğru cevabın yanındaki yuvarlağa dokun.' : 'Cümlenin doğru mu yanlış mı olduğunu seç.' };
  // "|" separates topic and code in the results.
  const explanation = line(draft.explanation).slice(0, LIMITS.explanation), topic = line(draft.topic.replaceAll('|', ' ')).slice(0, LIMITS.topic).trim();
  const extra = { ...(explanation ? { explanation } : {}), ...(topic ? { topic } : {}) };
  if (draft.type === 'tf') return { saved: { type: 'tf', prompt, correct: draft.right === 0 ? 0 : 1, ...extra } };
  return { saved: { type: 'mc', prompt, options: [options[draft.right], ...options.filter((_, i) => i !== draft.right)], ...extra } };
};

/** The questions of one subject, the newest first. Anything unreadable is left out. */
export const ownList = (all: OwnAll | null | undefined, poolId: string): OwnQuestion[] =>
  Object.entries(all?.[poolId] ?? {})
    .filter(([, q]) => typeof q?.prompt === 'string' && (q.type === 'tf' || (q.type === 'mc' && Array.isArray(q.options) && q.options.length === 4)))
    .map(([id, q]) => ({ ...q, id }))
    .sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));

export const seedOf = (q: Omit<OwnSaved, 'at'>): SeedQuestion => ({ type: q.type, prompt: q.prompt, options: q.options ?? ['Doğru', 'Yanlış'], ...(q.type === 'tf' ? { correct: q.correct } : {}), explanation: q.explanation ?? '', theme: q.topic || NO_TOPIC, own: true, ...(q.photo ? { photo: q.photo } : {}) });

/** The places in use, over all subjects. */
export const usedPlaces = (all: OwnAll | null | undefined): Set<string> => new Set(Object.values(all ?? {}).flatMap((pool) => Object.values(pool).flatMap((q) => q?.photo ?? [])));
export const freePlace = (all: OwnAll | null | undefined): string | undefined => {
  const used = usedPlaces(all);
  return Array.from({ length: PHOTOS }, (_, i) => `${i + 1}`).find((place) => !used.has(place));
};
/** What is written for one question: its own place, a new photo, and an old photo that is not used any more. All of it or nothing. */
export const changesFor = (uid: string, poolId: string, id: string, question: object | null, photo: DraftPhoto | undefined, all: OwnAll | null | undefined): Record<string, unknown> => {
  const old = all?.[poolId]?.[id]?.photo;
  const place = question && photo ? ('place' in photo ? photo.place : (old ?? freePlace(all))) : undefined;
  if (question && photo && !place) throw new Error('no place for a photo');
  return {
    [`own/${uid}/${poolId}/${id}`]: question && { ...question, ...(place ? { photo: place } : {}) },
    ...(photo && 'data' in photo && place ? { [`ownPhotos/${uid}/${place}`]: photo.data } : {}),
    ...(old && old !== place ? { [`ownPhotos/${uid}/${old}`]: null } : {}),
  };
};

export type Source = 'ready' | 'own' | 'mix';
/** The lesson questions of a game. Mixed: the teacher's own questions first, the rest from the ready ones. */
export const pickLesson = (source: Source, pool: Pool, targets: readonly string[], own: SeedQuestion[], count: number, played: ReadonlySet<string> = new Set(), random: () => number = Math.random): SeedQuestion[] => {
  const mine = source === 'ready' ? [] : pickQuestions({ ...pool, questions: own }, [...new Set(own.map(targetOf))], count, played, random);
  return source === 'own' ? mine : [...mine, ...pickQuestions(pool, targets, count - mine.length, played, random)];
};
