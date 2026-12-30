// Copies the multiple-choice questions of the AI Exam Survival site into src/questions/*.json.
// How to run: see scripts/import-questions.sh. The site's repository stays unchanged.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { MEB_SEEDS, mebOutcome } from '@site/quiz-bank-meb';
import { maarifThemes } from '@site/exam-prep-maarif';
import { PREP_TEST_8 } from '@site/exam-prep-test8';
import { PREP_TEST_9 } from '@site/exam-prep-test9';
import { QUIZ_QUESTION_BANK, type QuizQuestion } from '@site/quiz-question-bank';
import { topicName } from './topic-name';
import { TRUE_FALSE } from './true-false';
import { readOwn } from './own-questions';

const DATA = process.env.SITE_DATA!, OUT = process.env.OUT_DIR!;
// The board shows a question to a whole class: longer texts stay on the site.
const MAX_PROMPT = 320, MAX_OPTION = 90, MAX_EXPLANATION = 420;
const SUBJECTS: Record<string, [string, string]> = {
  Turkish: ['turkce', 'Türkçe'], Mathematics: ['matematik', 'Matematik'], Science: ['fen', 'Fen Bilimleri'],
  'Revolution History': ['inkilap', 'T.C. İnkılap Tarihi'], Physics: ['fizik', 'Fizik'], Chemistry: ['kimya', 'Kimya'], Biology: ['biyoloji', 'Biyoloji'],
  Literature: ['edebiyat', 'Türk Dili ve Edebiyatı'], History: ['tarih', 'Tarih'], Geography: ['cografya', 'Coğrafya'],
  Philosophy: ['felsefe', 'Felsefe'], Religion: ['din', 'Din Kültürü ve Ahlak Bilgisi'], English: ['ingilizce', 'İngilizce'],
};

// Türk Dili ve Edebiyatı uses the same skill codes in every theme; the official sentence names one theme only.
const TDE: Record<string, string> = {
  'TDE2.1': 'Okuma: süreci yönetme', 'TDE2.2': 'Okuma: anlam oluşturma', 'TDE2.3': 'Okuma: metni çözümleme', 'TDE2.4': 'Okuma: süreci değerlendirme',
  'TDE4.1': 'Yazma: süreci yönetme', 'TDE4.2': 'Yazma: içerik oluşturma', 'TDE4.3': 'Yazma: kuralları uygulama',
};
const texts: Record<string, string> = {};
const walk = (x: unknown): void => {
  if (Array.isArray(x)) x.forEach(walk);
  else if (x && typeof x === 'object') {
    const row = x as Record<string, unknown>;
    if (typeof row.code === 'string' && typeof row.cikti === 'string') texts[row.code] = row.cikti;
    Object.values(row).forEach(walk);
  }
};
for (const f of readdirSync(DATA).filter((f) => f.endsWith('outcomes.json'))) walk(JSON.parse(readFileSync(`${DATA}/${f}`, 'utf8')));

// Options of the site's questions made equally long here (the right one stood out as the longest); the site itself stays unchanged.
type Fix = { prompt: string; was: string[]; now: string[]; used?: boolean };
const fixes: Fix[] = ['8', '9', '10-11'].flatMap((g) =>
  Object.values(JSON.parse(readFileSync(`${process.env.OWN_DIR}/../option-fixes-${g}.json`, 'utf8')) as Record<string, Fix[]>).flat());
const balanced = (prompt: string, options: string[]): string[] => {
  const fix = fixes.find((f) => f.prompt === prompt && f.was.join('|') === options.join('|'));
  if (fix) fix.used = true;
  return fix ? fix.now : options;
};

// The game mixes the options, so an explanation must not say "the first sentence" for an option.
const placeless = (prompt: string, text: string): string => !prompt.includes('Aşağıdaki cümle') && !prompt.startsWith('Aşağıdakilerden') ? text
  : text.replace(/İlk cümle/g, 'Doğru cevaptaki cümle').replace(/([^“”])ilk cümle/g, '$1doğru cevaptaki cümle')
    .replace('sonuncusu ise basit bir cümledir', 'tek yargılı olan ise basit bir cümledir').replace('sonuncusunda söz sanatı yoktur', 'karla ilgili cümlede söz sanatı yoktur');

const wanted = (q: QuizQuestion): boolean => {
  if (q.grade === '8') return !(q.subject === 'English') || q.topic.startsWith('A2 · LGS · ');
  if (!['9', '10', '11'].includes(q.grade)) return false;
  if (q.subject !== 'English') return q.subject in (MEB_SEEDS[q.grade] ?? {});
  if (q.grade === '9') return q.topic.startsWith('A2 · Grade 9 · ');
  return /^B1 · (Grammar|Vocabulary)$/.test(q.topic);
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const all = [...QUIZ_QUESTION_BANK, ...PREP_TEST_8, ...PREP_TEST_9].filter(wanted);
const index: Array<{ id: string; grade: string; subject: string; count: number }> = [];
const left: string[] = [];
for (const grade of ['8', '9', '10', '11'])
  for (const [subject, [slug, name]] of Object.entries(SUBJECTS)) {
    const mine = all.filter((q) => q.grade === grade && q.subject === subject);
    if (mine.length === 0) continue;
    const questions = mine.flatMap((q) => {
      const outcome = mebOutcome(q);
      const right = q.options.find((o) => o.id === q.correctOptionId)!;
      const row = { theme: topicName(q.topic), ...(outcome ? { outcome } : {}), prompt: q.prompt, options: balanced(q.prompt, [right.text, ...q.options.filter((o) => o !== right).map((o) => o.text)]), explanation: placeless(q.prompt, q.explanation) };
      const fits = row.prompt.length <= MAX_PROMPT && row.options.every((o) => o.length <= MAX_OPTION) && row.explanation.length <= MAX_EXPLANATION;
      return [{ row, fits }];
    }).filter(({ row, fits }, _, rows) => {
      // A long question stays only when it is the only one of its learning outcome.
      const keep = fits || (row.outcome !== undefined && !rows.some((r) => r.fits && r.row.outcome === row.outcome));
      if (!keep) left.push(`${grade}-${slug} ${row.outcome ?? row.theme}`);
      return keep;
    }).map(({ row }) => row);
    const id = `${grade}-${slug}`;
    // Questions written for this app only (scripts/own/<id>.txt). An outcome's theme is the one the site's questions use.
    const own = readOwn(id, (code) => questions.find((q) => 'outcome' in q && q.outcome === code)?.theme);
    const extra = [...(TRUE_FALSE[id] ?? []), ...own];
    const order = grade === '8' || subject === 'English' ? [...new Set(mine.map((q) => topicName(q.topic)))] : maarifThemes(grade, subject as never).map(topicName);
    const ownThemes = subject === 'English' ? own.map((q) => q.theme) : [];
    const themes = [...ownThemes, ...order, ...questions.map((q) => q.theme)].filter((t, i, a) => a.indexOf(t) === i && [...questions, ...own].some((q) => q.theme === t));
    for (const t of extra) if (!themes.includes(t.theme)) throw new Error(`${id}: ${t.theme}`);
    const codes = [...new Set([...questions, ...own].flatMap((q) => ('outcome' in q && q.outcome ? [q.outcome as string] : [])))].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
    const outcomes = Object.fromEntries(codes.map((c) => [c, TDE[c] ?? texts[c] ?? '']));
    writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ grade, subject: name, themes, outcomes, questions: [...questions, ...extra] }, null, 1) + '\n');
    index.push({ id, grade, subject: name, count: questions.length + extra.length });
    const was = new Set(mine.map((q) => mebOutcome(q)).filter(Boolean));
    console.log(id, `${questions.length}/${mine.length}`, `themes ${themes.length}`, `outcomes ${codes.length}/${was.size}`, `no text ${codes.filter((c) => !texts[c]).length}`, 'min/theme', Math.min(...themes.map((t) => [...questions, ...own].filter((q) => q.theme === t).length)), `own ${own.length}`);
  }
// Grades 5, 6 and 7: the site has no questions for them, everything is written for this app (scripts/own/<grade>-*.txt; official outcomes in outcomes-<grade>.json).
const MIDDLE: Array<[slug: string, name: string]> = [['turkce', 'Türkçe'], ['matematik', 'Matematik'], ['fen', 'Fen Bilimleri'], ['sosyal', 'Sosyal Bilgiler'], ['din', 'Din Kültürü ve Ahlak Bilgisi'], ['ingilizce', 'İngilizce']];
for (const grade of ['7', '6', '5']) {
const official: Record<string, [theme: string, text: string]> = JSON.parse(readFileSync(`${process.env.OWN_DIR}/outcomes-${grade}.json`, 'utf8'));
index.unshift(...MIDDLE.map(([slug, subject]) => {
  const id = `${grade}-${slug}`;
  const questions = readOwn(id, (code) => official[code]?.[0]);
  const themes = [...new Set(questions.map((q) => q.theme))];
  const outcomes = Object.fromEntries([...new Set(questions.flatMap((q) => q.outcome ?? []))].map((c) => [c, official[c][1]]));
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ grade, subject, themes, outcomes, questions }, null, 1) + '\n');
  console.log(id, `own ${questions.length}`, `themes ${themes.length}`, `outcomes ${Object.keys(outcomes).length}`);
  return { id, grade, subject, count: questions.length };
}));
}
writeFileSync(`${OUT}/index.json`, JSON.stringify(index, null, 1) + '\n');
for (const f of fixes) if (!f.used) throw new Error(`option fix not used: ${f.prompt}`);
console.log('total', index.reduce((n, r) => n + r.count, 0), 'left out', left.length);
