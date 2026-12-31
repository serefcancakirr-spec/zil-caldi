// The rules of the game: pure functions, no Firebase, no screen. Tested in tests/model.test.ts.

/** A drawing that belongs to a question: src/pictures/<name>.svg and what it shows. */
export type Pic = { name: string; alt: string };
export type SeedQuestion = {
  /** Left out in the imported files: multiple choice. */
  type?: 'mc' | 'tf';
  prompt: string;
  /** mc: four options, the FIRST one is correct (they are mixed when a game opens). tf: ['Doğru', 'Yanlış']. */
  options: string[];
  /** Only for tf: 0 = Doğru, 1 = Yanlış. */
  correct?: 0 | 1;
  explanation: string;
  theme: string;
  /** Learning outcome code of the MEB program, e.g. MAT.9.1.1 (grades 9–11, not English). */
  outcome?: string;
  /** A break between lesson questions: no points, not in the class results. */
  fun?: boolean;
  /** Written by the teacher who opened the game. */
  own?: boolean;
  pic?: Pic;
  /** The place of the teacher's photo (own questions). */
  photo?: string;
};
/** One grade and subject: src/questions/<grade>-<subject>.json */
export type Pool = { grade: string; subject: string; themes: string[]; outcomes: Record<string, string>; questions: SeedQuestion[] };
export type QuestionSet = { title: string; questions: SeedQuestion[]; outcomes: Record<string, string> };
/** A question as it is played: options in their final order. */
export type PlayQuestion = { type: 'mc' | 'tf'; prompt: string; options: string[]; correct: number; explanation: string; theme: string; outcome?: string; fun?: boolean; own?: boolean; pic?: Pic; photo?: string };
export type Answer = { choice: number; at: number };
/** One graded answer: chosen option, points and, for a right answer, the milliseconds it took. */
export type Graded = { c: number; p: number; t?: number };
export type Standing = { uid: string; name: string; total: number; rank: number };

export const CORRECT_POINTS = 16;
export const SPEED_POINTS = 4;
export const MIN_NAME = 2;
export const MAX_NAME = 16;
/** The rules accept answers this long after the time is over; the teacher's tablet waits a little longer. */
export const GRACE_MS = 1500;
export const CLOSE_AFTER_MS = GRACE_MS + 300;

export const mix = <T>(items: T[], random: () => number = Math.random): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** A question of an English subject says True / False. Only the words shown change: saved mistakes are found by the text in the question files. */
export const prepare = (seed: SeedQuestion, poolId = '', random: () => number = Math.random): PlayQuestion => {
  const common = { prompt: seed.prompt, explanation: seed.explanation, theme: seed.theme, ...(seed.outcome ? { outcome: seed.outcome } : {}), ...(seed.fun ? { fun: true } : {}), ...(seed.own ? { own: true } : {}), ...(seed.pic ? { pic: seed.pic } : {}), ...(seed.photo ? { photo: seed.photo } : {}) };
  if (seed.type === 'tf') return { type: 'tf', ...common, options: poolId.endsWith('-ingilizce') && !seed.fun ? ['True', 'False'] : ['Doğru', 'Yanlış'], correct: seed.correct ?? 0 };
  const order = mix(seed.options.map((_, i) => i), random);
  return { type: 'mc', ...common, options: order.map((i) => seed.options[i]), correct: order.indexOf(0) };
};

/** 16 for a right answer plus up to 4 for speed. A wrong answer is 0. */
export const pointsFor = (right: boolean, elapsedMs: number, durationMs: number): number => {
  if (!right) return 0;
  const left = Math.min(1, Math.max(0, 1 - elapsedMs / durationMs));
  return CORRECT_POINTS + Math.round(SPEED_POINTS * left);
};

export const gradeAnswers = (question: PlayQuestion, answers: Record<string, Answer>, startedAt: number, durationMs: number) => {
  const graded: Record<string, Graded> = {};
  const counts = question.options.map(() => 0);
  for (const [uid, answer] of Object.entries(answers)) {
    if (!(answer.choice in counts)) continue;
    counts[answer.choice]++;
    const p = question.fun ? 0 : pointsFor(answer.choice === question.correct, answer.at - startedAt, durationMs);
    graded[uid] = { c: answer.choice, p, ...(p > 0 ? { t: Math.max(0, answer.at - startedAt) } : {}) };
  }
  return { graded, counts };
};

/** Everyone in the game, best first; with equal points the faster one is ahead. Only a full tie shares a rank (1, 2, 2, 4). */
export const standings = (names: Record<string, string>, rounds: Array<Record<string, Graded> | undefined>): Standing[] => {
  const time = Object.fromEntries(Object.keys(names).map((uid) => [uid, rounds.reduce((sum, round) => sum + (round?.[uid]?.t ?? 0), 0)]));
  const rows = Object.entries(names).map(([uid, name]) => ({ uid, name, total: rounds.reduce((sum, round) => sum + (round?.[uid]?.p ?? 0), 0), rank: 0 }));
  rows.sort((a, b) => b.total - a.total || time[a.uid] - time[b.uid] || a.name.localeCompare(b.name, 'tr'));
  rows.forEach((row, i) => {
    row.rank = i > 0 && rows[i - 1].total === row.total && time[rows[i - 1].uid] === time[row.uid] ? rows[i - 1].rank : i + 1;
  });
  return rows;
};

/** The team for someone who joins now: the smallest one, so that the teams stay equal. */
export const nextTeam = (teamOf: Record<string, number>, count: number): number => {
  const sizes = Array.from({ length: count }, (_, team) => Object.values(teamOf).filter((t) => t === team).length);
  return sizes.indexOf(Math.min(...sizes));
};
export type TeamRow = { team: number; points: number; rank: number };
/** Teams with at least one student, best first. Points = the average of the members (one decimal), so that a bigger team has no advantage. */
export const teamStandings = (rows: Array<{ uid: string; total: number }>, teamOf: Record<string, number>, count: number): TeamRow[] => {
  const out = Array.from({ length: count }, (_, team) => {
    const mine = rows.filter((row) => teamOf[row.uid] === team);
    return { team, size: mine.length, points: Math.round((mine.reduce((sum, row) => sum + row.total, 0) / mine.length) * 10) / 10 };
  }).filter((row) => row.size > 0);
  return out.map(({ team, points }) => ({ team, points, rank: 1 + out.filter((other) => other.points > points).length })).sort((a, b) => a.rank - b.rank || a.team - b.team);
};

export type Hard = { index: number; prompt: string; answer: string; right: number; answered: number };
/** Questions with at least one wrong answer, the lowest share of right answers first. */
export const hardest = (questions: PlayQuestion[], rounds: Array<Record<string, Graded> | undefined>, limit = 3): Hard[] =>
  questions
    .flatMap((q, index) => {
      if (q.fun) return [];
      const all = Object.values(rounds[index] ?? {});
      return [{ index, prompt: q.prompt, answer: q.options[q.correct], right: all.filter((g) => g.c === q.correct).length, answered: all.length }];
    })
    .filter((row) => row.answered > row.right)
    .sort((a, b) => a.right / a.answered - b.right / b.answered || a.index - b.index)
    .slice(0, limit);

/** Spaces tidied, invisible characters out, at most 16 characters. */
export const cleanName = (raw: string): string =>
  Array.from(raw.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim())
    .reduce((out, ch) => (out.length + ch.length <= MAX_NAME ? out + ch : out), '')
    .trim();

/** A name already in the game gets a number: Papatya, Papatya 2 … */
export const uniqueName = (name: string, taken: string[]): string => {
  const key = (s: string) => s.toLocaleLowerCase('tr');
  const used = new Set(taken.map(key));
  if (!used.has(key(name))) return name;
  for (let n = 2; ; n++) if (!used.has(key(`${name} ${n}`))) return `${name} ${n}`;
};

export const cleanCode = (raw: string): string => raw.replace(/\D/g, '').slice(0, 6);
export const showCode = (code: string): string => `${code.slice(0, 3)} ${code.slice(3)}`;
export const newCode = (random: () => number = Math.random): string => String(100000 + Math.floor(random() * 900000));
/** 3845 → "3 845" */
export const showPoints = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

/** Stands for the outcome code of a teacher's own question, so that its topic never mixes with a ready theme of the same name. */
export const OWN = '*';
/** The theme of an own question without a topic. */
export const NO_TOPIC = 'Öğretmenin soruları';
/** What a question practises: theme and learning outcome (the theme alone when there is no code). */
export const targetOf = (q: { theme: string; outcome?: string; own?: boolean }): string => `${q.theme}|${q.own ? OWN : (q.outcome ?? '')}`;
/** The small line under a question. */
export const labelOf = (q: { theme: string; outcome?: string; own?: boolean }, title: string): string => (q.own ? `${q.theme === NO_TOPIC ? title : q.theme} · Öğretmenin sorusu` : q.outcome ? `${q.theme} · ${q.outcome}` : q.theme);

/**
 * Questions for one game: one from each chosen target in turn, so that every chosen outcome is practised before any
 * comes twice. Questions not played yet on this tablet come first.
 */
export const pickQuestions = (pool: Pool, targets: readonly string[], count: number, played: ReadonlySet<string> = new Set(), random: () => number = Math.random): SeedQuestion[] => {
  const piles = mix([...targets], random)
    .map((target) => {
      const all = mix(pool.questions.filter((q) => targetOf(q) === target), random);
      return [...all.filter((q) => !played.has(q.prompt)), ...all.filter((q) => played.has(q.prompt))];
    })
    .filter((pile) => pile.length > 0);
  const out: SeedQuestion[] = [];
  for (let round = 0; out.length < count && piles.some((p) => p.length > round); round++)
    for (const pile of piles) if (out.length < count && pile[round]) out.push(pile[round]);
  return out;
};

export type TargetRow = { target: string; theme: string; outcome?: string; right: number; answered: number };
/** Class result per learning outcome, the weakest first. */
export const byTarget = (questions: PlayQuestion[], rounds: Array<Record<string, Graded> | undefined>): TargetRow[] => {
  const rows = new Map<string, TargetRow>();
  questions.forEach((q, i) => {
    if (q.fun) return;
    const target = targetOf(q);
    const row = rows.get(target) ?? { target, theme: q.theme, ...(q.outcome ? { outcome: q.outcome } : {}), right: 0, answered: 0 };
    for (const g of Object.values(rounds[i] ?? {})) {
      row.answered++;
      if (g.c === q.correct) row.right++;
    }
    rows.set(target, row);
  });
  return [...rows.values()].filter((r) => r.answered > 0).sort((a, b) => a.right / a.answered - b.right / b.answered);
};

/** One student's own result per learning outcome, the weakest first. A question without an answer counts as not right. */
export const ownTargets = (questions: PlayQuestion[], rounds: Array<Record<string, Graded> | undefined>, uid: string): Array<{ target: string; right: number; of: number }> => {
  const rows = new Map<string, { target: string; right: number; of: number }>();
  questions.forEach((q, i) => {
    if (q.fun || !rounds[i]) return;
    const target = targetOf(q);
    const row = rows.get(target) ?? { target, right: 0, of: 0 };
    row.of++;
    if (rounds[i]?.[uid]?.c === q.correct) row.right++;
    rows.set(target, row);
  });
  return [...rows.values()].sort((a, b) => a.right / a.of - b.right / b.of || b.of - a.of);
};

export const LEVELS = ['Kolay', 'Orta', 'Zor'] as const;
export type Level = (typeof LEVELS)[number];
export type FunQuestion = SeedQuestion & { level: string };
export const FUN_EVERY = 5;
/** The "subject" of a whole game of fun questions. */
export const FUN_POOL = 'eglence';
export const MIXED = 'Karışık';
/** The usual level of the fun questions: grades 5–6 easy, 7–8 medium, 9–11 hard. */
export const levelFor = (grade: string): Level => (Number(grade) <= 6 ? 'Kolay' : Number(grade) <= 8 ? 'Orta' : 'Zor');
/** Adds one fun question of this level after every fifth lesson question, each time from another topic. */
export const withFun = (lesson: SeedQuestion[], fun: readonly FunQuestion[], level: Level, played: ReadonlySet<string> = new Set(), random: () => number = Math.random): SeedQuestion[] => {
  const mine: SeedQuestion[] = fun.filter((q) => q.level === level).map(({ level: _, ...q }) => q);
  const pool: Pool = { grade: '', subject: '', themes: [], outcomes: {}, questions: mine };
  const breaks = pickQuestions(pool, [...new Set(mine.map(targetOf))], Math.floor(lesson.length / FUN_EVERY), played, random);
  return lesson.flatMap((q, i) => ((i + 1) % FUN_EVERY === 0 ? [q, breaks[(i + 1) / FUN_EVERY - 1]] : [q]));
};
/** A whole game of fun questions, with points (not marked as `fun`). Mixed = from easy to hard, a third of each level. */
export const pickFun = (all: readonly FunQuestion[], topics: readonly string[], level: Level | typeof MIXED, count: number, played: ReadonlySet<string> = new Set(), random: () => number = Math.random): SeedQuestion[] => {
  const levels = level === MIXED ? LEVELS : [level];
  const of = (l: Level) => all.filter((q) => q.level === l && topics.includes(q.theme)).map(({ level: _, fun: _fun, ...q }): SeedQuestion => q);
  return levels.flatMap((l, i) => {
    const size = Math.floor(((i + 1) * count + levels.length - 1) / levels.length) - Math.floor((i * count + levels.length - 1) / levels.length);
    const questions = of(l);
    return pickQuestions({ grade: '', subject: '', themes: [], outcomes: {}, questions }, [...new Set(questions.map(targetOf))], size, played, random);
  });
};
/** "Soru 6 / 10": the breaks are not counted. */
export const placeOf = (questions: ReadonlyArray<{ fun?: boolean }>, index: number) => ({ no: questions.slice(0, index + 1).filter((q) => !q.fun).length, total: questions.filter((q) => !q.fun).length, fun: Boolean(questions[index]?.fun) });
