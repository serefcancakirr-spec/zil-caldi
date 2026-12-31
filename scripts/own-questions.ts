// Reads the questions written for this app only: scripts/own/<grade>-<subject>.txt
//   # MAT.10.1.1            the learning outcome (its theme is looked up)
//   # TDE2.3 @ Theme        an outcome used in several themes
//   # @ Theme               a theme without outcome codes (English)
//   ? question              multiple choice, then   = right | wrong | wrong | wrong
//   T sentence / F sentence a true / a false sentence (Doğru / Yanlış)
//   ! name | description   the question's picture (src/pictures/<name>.svg, drawn in scripts/pictures) and what it shows, without the answer
//   > explanation
import { existsSync, readFileSync } from 'node:fs';

export type OwnQuestion = { theme: string; outcome?: string; type?: 'tf'; prompt: string; options: string[]; correct?: 0 | 1; explanation: string; pic?: { name: string; alt: string } };

export const parseOwn = (text: string, themeOf: (code: string) => string | undefined): OwnQuestion[] => {
  const out: OwnQuestion[] = [];
  let place: { theme: string; outcome?: string } | undefined;
  let open: OwnQuestion | undefined;
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const stop = (why: string): never => { throw new Error(`line ${i + 1}: ${why}: ${line}`); };
    const mark = line[0], rest = line.slice(2).trim();
    if (line[1] !== ' ') stop('no space after the mark');
    if (!'=>!'.includes(mark) && open) stop('the question before has no explanation');
    if (mark === '#') {
      const [code, theme] = rest.split('@').map((x) => x.trim());
      const found = theme || themeOf(code);
      if (!found) stop('unknown outcome');
      place = { theme: found!, ...(code ? { outcome: code } : {}) };
    } else if (!place) stop('no outcome yet');
    else if (mark === '?') open = { ...place, prompt: rest, options: [], explanation: '' };
    else if (mark === 'T' || mark === 'F') open = { ...place, type: 'tf', prompt: rest, options: ['Doğru', 'Yanlış'], correct: mark === 'T' ? 0 : 1, explanation: '' };
    else if (mark === '=') {
      if (!open || open.type) stop('options without a question');
      open!.options = rest.split(' | ').map((x) => x.trim());
      if (open!.options.length !== 4) stop('not four options');
    } else if (mark === '!') {
      const [name, alt] = rest.split(' | ');
      if (!open || !alt) stop('picture without a question or a description');
      open!.pic = { name, alt };
    } else if (mark === '>') {
      if (!open || open.options.length === 0) stop('explanation without a question');
      out.push({ ...open!, explanation: rest });
      open = undefined;
    } else stop('unknown mark');
  });
  if (open) throw new Error('the last question has no explanation');
  return out;
};

export const readOwn = (id: string, themeOf: (code: string) => string | undefined): OwnQuestion[] => {
  const file = `${process.env.OWN_DIR}/${id}.txt`;
  if (!existsSync(file)) return [];
  try {
    return parseOwn(readFileSync(file, 'utf8'), themeOf);
  } catch (e) {
    throw new Error(`${file} ${(e as Error).message}`);
  }
};
