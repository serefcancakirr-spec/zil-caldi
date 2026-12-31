// "Toplu yapıştır": finds the questions in a pasted text with fixed rules (no AI). Pure.
import { checkDraft, LIMITS, type Draft, type OwnQuestion, type OwnSaved } from './own-model.ts';

export const MAX_PASTED = 40;
/** One question found. `options` has up to five texts in the order of the source; `right` = the correct one, null = not known. */
export type Found = { no: number; type: 'mc' | 'tf'; prompt: string; options: string[]; right: number | null; explanation: string; doubt: '' | 'underline' | 'picture' | 'same' };

const tidy = (s: string) => s.replace(/\r\n?/g, '\n').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '').replace(/[^\S\n]/g, ' ');
const flat = (s: string) => s.replace(/\s+/g, ' ').trim();

/** A pattern for Turkish words in small or capital letters: i, ı, I and İ count as the same. */
const words = (pattern: RegExp): RegExp => new RegExp(pattern.source.replace(/[iı]/g, '[iıİI]'), pattern.flags);

const START = /^\s*\**\s*(?:soru\s*)?(\d{1,3})\s*[.):–-](?!\d)\s*(.*)$/i;
const START_WORD = /^\s*\**\s*soru\s*(\d{1,3})\s*\**\s*$/i;
const PAIR = /(\d{1,3})\s*[-–.):=]?\s*([A-Ea-e])(?![\p{L}\d])/gu;
const KEY_HEAD = words(/^\s*\**\s*(?:doğru\s+)?(?:cevap|yanıt)(?:lar|\s*anahtarı)\s*\**\s*[:–-]?\s*/iu);
const onlyPairs = (line: string) => /\d/.test(line) && line.replace(PAIR, '').replace(/[\s,;|/•*–-]/g, '') === '';

type Mark = { letter: number; at: number; end: number };
/** Where the options start: the A) with the most letters after it. Two columns (A C / B D) are fine. */
export const marksOf = (block: string): Mark[] => {
  let best: Mark[] = [];
  for (const letters of ['ABCDE', 'abcde'])
    for (const first of block.matchAll(new RegExp(`(?:^|\\n|\\s)\\(?${letters[0]}\\s?([).-])`, 'g'))) {
      const sign = first[1], lineStart = block[first.index] === '\n' || first.index === 0;
      // "A." and "A-" count only at the beginning of a line: "A. Einstein" in a text is no option.
      if (sign !== ')' && !lineStart) continue;
      const marks: Mark[] = [{ letter: 0, at: first.index, end: first.index + first[0].length }];
      for (let n = 1; n < 5; n++) {
        const found = new RegExp(`(?:\\n|\\s)\\(?${letters[n]}\\s?\\${sign}`).exec(block.slice(marks[0].end - 1));
        if (!found) break;
        marks.push({ letter: n, at: marks[0].end - 1 + found.index, end: marks[0].end - 1 + found.index + found[0].length });
      }
      if (marks.length >= Math.max(2, best.length)) best = marks;
    }
  return best;
};

/** Lines broken by a PDF are joined again; short lines, lists and speakers stay on their own line. */
const joinLines = (text: string): string => {
  const out: string[] = [];
  for (const raw of text.split('\n')) {
    const line = flat(raw).replace(/^\*+|\*+$/g, '');
    if (!line) continue;
    const before = out.at(-1);
    const own = /^(?:[IVX]{1,4}\s*[.)-]|[•●▪–—-]\s|\d+\s*[.)]\s*[^\s\p{Ll}]|\p{Lu}[\p{L}. ]{0,18}:)/u.test(line);
    if (before && !own && ((before.length >= 45 && !/[.?!:;…]["”’)]*$/.test(before)) || /^\p{Ll}/u.test(line))) out[out.length - 1] = `${before} ${line}`;
    else out.push(line);
  }
  return out.join('\n');
};

const NOTE = words(/^\s*(?:doğru\s+)?(?:cevap|yanıt|açıklama|çözüm)/iu);
const EXPLANATION = words(/(?:^|\n)\s*(?:açıklama|çözüm)\s*[:–-]([\s\S]*)$/iu);
const ANSWER = words(/(?:^|\s|\()(?:doğru[^\S\n]+)?(?:cevap|yanıt|answer)[^\S\n]*[:=–-]?[^\S\n]*\(?(doğru|yanlış|true|false|[A-EYa-ey])(?![\p{L}])\)?[^\n]*/iu);
const SIGNED = words(/(?:cevap|yanıt|answer)\s*[:=–-]/iu);
const UNSIGNED = words(/^\s*(?:doğru\s+)?(?:cevap|yanıt)\s+[A-E]\s*$/iu);
const UNDERLINE = words(/altı\s+çizili|underlined/iu);
const PICTURE = words(/(?:görsel|şekil|tablo|grafi[kğ]|harita|resim|resm)\p{L}*\s+(?:göre|bakarak|incele\p{L}*)|(?:şekilde|görselde|tabloda|grafikte|haritada|resimde)(?:ki)?(?!\p{L})|(?:yukarıda|aşağıda|yanda)(?:ki)?\s+(?:verilen\s+)?(?:görsel|şekil|tablo|grafi[kğ]|harita|resim|resm)/iu);

type Block = { no: number; text: string; nested: boolean };
export const findQuestions = (raw: string): { found: Found[]; more: number } => {
  const lines = tidy(raw).split('\n');
  const numbered = lines.some((l) => START.test(l) && !onlyPairs(l));
  const blocks: Block[] = [];
  let key = new Map<number, number>(), inKey = false, fromKey = 0;
  const giveKey = () => {
    for (const b of blocks.slice(fromKey)) if (key.has(b.no)) keys.set(b, key.get(b.no)!);
    key = new Map();
    fromKey = blocks.length;
  };
  const keys = new Map<Block, number>();
  for (const line of lines) {
    const head = KEY_HEAD.exec(line);
    const rest = head ? line.slice(head[0].length) : line;
    if ((head && (!flat(rest) || onlyPairs(rest))) || onlyPairs(rest)) {
      if (head || inKey || [...rest.matchAll(PAIR)].length > 1 || /^\s*\d+\s*[-–.):=]?\s*[A-Ea-e]\s*$/.test(rest)) {
        for (const [, no, letter] of rest.matchAll(PAIR)) key.set(Number(no), 'ABCDE'.indexOf(letter.toUpperCase()));
        inKey = true;
        continue;
      }
    }
    if (!line.trim()) {
      if (blocks.length) blocks[blocks.length - 1].text += '\n';
      continue;
    }
    if (inKey) giveKey(); // text after a key: another test begins
    const now = blocks.at(-1), start = START_WORD.exec(line) ?? START.exec(line);
    const options = now ? marksOf(now.text).length : 0;
    if (start) {
      const no = Number(start[1]);
      const isNew = !now || inKey || (options >= 2 && (no === now.no + 1 || (options >= 4 && (no === 1 || (no > now.no && no <= now.no + 10))))) || (options < 2 && !now.nested && no === now.no + 1 && now.text.trim().length > 0);
      if (isNew) {
        inKey = false;
        blocks.push({ no, text: `${start[2] ?? ''}\n`, nested: false });
        continue;
      }
      if (options < 2 && no === 1) now.nested = true; // a numbered list inside the question
    } else if (!numbered && (!now || inKey || (options >= 4 && !/^\s*\(?[A-Ea-e]\s?[).-]/.test(line) && !NOTE.test(line)))) {
      // No numbers at all: after four options the next line is a new question.
      inKey = false;
      blocks.push({ no: blocks.length + 1, text: `${line}\n`, nested: false });
      continue;
    }
    inKey = false;
    if (now) now.text += `${line}\n`;
  }
  giveKey();
  const all = blocks.map((b) => readBlock(b, keys.get(b))).filter((q): q is Found => q !== null);
  return { found: all.slice(0, MAX_PASTED), more: Math.max(0, all.length - MAX_PASTED) };
};

const readBlock = ({ no, text }: Block, keyed: number | undefined): Found | null => {
  let explanation = '', right: number | null = keyed ?? null, tf: number | null = null;
  text = text.replace(EXPLANATION, (_, rest: string) => {
    explanation = flat(rest);
    return '\n';
  });
  // "Cevap: B" under the question or at the end of a line, also "Cevap: Doğru" for a true / false sentence.
  const read = (part: string) => part.replace(ANSWER, (whole: string, value: string) => {
    // Without a sign it must be a line of its own: "cevap a" can be a part of a sentence.
    if (!SIGNED.test(whole) && !UNSIGNED.test(whole)) return whole;
    const v = value.toLocaleLowerCase('tr');
    if (['doğru', 'true', 'd'].includes(v)) tf = 0;
    if (['yanlış', 'false', 'y'].includes(v)) tf = 1;
    if (/^[a-e]$/.test(v)) right = 'abcde'.indexOf(v);
    return '\n';
  });
  text = read(explanation && ANSWER.test(explanation) ? `${text}\n${explanation}` : text);
  if (ANSWER.test(explanation)) explanation = '';
  const marks = marksOf(text);
  const prompt = joinLines(marks.length ? text.slice(0, marks[0].at) : text);
  if (!prompt && marks.length === 0) return null;
  const byPlace = [...marks].sort((a, b) => a.at - b.at);
  const options: string[] = [];
  byPlace.forEach((m, i) => {
    let option = flat(text.slice(m.end, byPlace[i + 1]?.at)).replace(/^\*+\s*|\s*\*+$/g, '');
    if (/[✓✔✅]/u.test(option)) {
      right = m.letter;
      option = flat(option.replace(/[✓✔✅\uFE0F]/gu, ''));
    }
    options[m.letter] = option;
  });
  if (right !== null && right >= options.length) right = null;
  const doubt = UNDERLINE.test(prompt) ? 'underline' : PICTURE.test(prompt) ? 'picture' : '';
  if (options.length === 0 && (tf !== null || keyed === undefined)) return { no, type: tf === null ? 'mc' : 'tf', prompt, options, right: tf, explanation: explanation.slice(0, LIMITS.explanation), doubt };
  return { no, type: 'mc', prompt, options, right, explanation: explanation.slice(0, LIMITS.explanation), doubt };
};

/** Of five options the last wrong one goes; -1 = none (yet). */
export const dropped = (q: Pick<Found, 'options' | 'right'>): number => (q.options.length < 5 || q.right === null ? -1 : q.right === 4 ? 3 : 4);
/** The question as it will be on the form, with four options. */
export const toDraft = (q: Found, topic: string): Draft => {
  const base = { type: q.type, prompt: q.prompt, explanation: q.explanation, topic };
  if (q.type === 'tf') return { ...base, options: ['', '', '', ''], right: q.right };
  const out = dropped(q), keep = q.options.map((_, i) => i).filter((i) => (out < 0 ? i < 4 : i !== out));
  return { ...base, options: [0, 1, 2, 3].map((i) => (keep[i] === undefined ? '' : q.options[keep[i]])), right: q.right === null ? null : keep.indexOf(q.right) };
};
/** What is still to do before this question can be saved; '' = ready. */
export const stillTo = (q: Found): string => {
  if (q.type === 'mc' && q.options.length < 4) return q.options.length === 0 ? 'Seçenekler bulunamadı' : `${q.options.length} seçenek var, dört olmalı`;
  if (q.right === null) return 'Doğru cevaba dokun';
  const result = checkDraft(toDraft(q, ''));
  if ('problem' in result) return result.problem;
  return { '': '', underline: 'Altı çizili yazı alınamadı', picture: 'Resim ya da tablo gerekebilir', same: 'Bu soru sende var' }[q.doubt];
};
const same = (q: Omit<OwnSaved, 'at'>) => [q.prompt, q.options?.[0] ?? q.correct].join('|').toLocaleLowerCase('tr').replace(/\s+/g, ' ');
/** Marks what the teacher already has. */
export const markSame = (found: Found[], own: OwnQuestion[]): Found[] => {
  const have = new Set(own.map(same));
  return found.map((q) => {
    const result = checkDraft(toDraft(q, ''));
    if ('problem' in result) return q;
    const k = same(result.saved), twice = have.has(k);
    have.add(k);
    return twice ? { ...q, doubt: 'same' as const } : q;
  });
};
