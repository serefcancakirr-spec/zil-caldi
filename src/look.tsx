// Small pieces of the look, without Firebase: the solo practice page uses only these.
import type { CSSProperties, ReactNode } from 'react';
import { Back, goHome } from './back.tsx';

export const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * A prompt in parts: the text to read and the question itself (`root`, written bold), which is its last sentence or,
 * when a text follows it, its first line. Without a clear question the whole prompt is the question.
 */
export type PromptParts = { text: string; root: string; after: string };
export const splitPrompt = (prompt: string): PromptParts => {
  const whole = { text: '', root: prompt, after: '' };
  const speaks = (line: string) => /^\p{L}[\p{L} .]{0,20}: /u.test(line);
  if (!/\?(\s*\([^()]*\))?$/.test(prompt)) {
    const line = prompt.indexOf('\n');
    return line > 10 && prompt[line - 1] === '?' && !speaks(prompt) ? { text: '', root: prompt.slice(0, line), after: prompt.slice(line) } : whole;
  }
  for (const found of [...prompt.matchAll(/[.!?…:][”"’)]*\s+|\)\s+(?=Bu )|\n+/g)].reverse()) {
    const at = found.index + found[0].length;
    const text = prompt.slice(0, at), root = prompt.slice(at);
    // "Hz. Ömer", "19. yüzyıl", "M.Ö. 3000", the inside of a quotation and what goes on after it are not a new sentence.
    const clear = /^(Bu|Buna|Bunun|Aşağıda\p{L}*|Hangi\p{L}*|Which|What) /u.test(root);
    if ((!clear && /(^|[\s(“"])(\d+|\p{Lu}\p{L}{0,2}|\p{Lu}\.\p{Lu})\.\s+$/u.test(text)) || !/^([\p{Lu}\d“"_]|\p{L}\()/u.test(root)) continue;
    if ((text.match(/“/g)?.length ?? 0) !== (text.match(/”/g)?.length ?? 0) || (text.match(/"/g)?.length ?? 0) % 2 === 1) continue;
    return speaks(root) || root.length < 10 || text.length < 10 ? whole : { text, root, after: '' };
  }
  return whole;
};

export const Prompt = ({ of, className, style }: { of: { type?: 'mc' | 'tf'; prompt: string }; className?: string; style?: CSSProperties }) => {
  const { text, root, after } = of.type === 'tf' ? { text: '', root: of.prompt, after: '' } : splitPrompt(of.prompt);
  return (
    <h1 className={className} style={style}>
      {text && <span className="passage">{text}</span>}
      <span className={text || after ? 'root' : ''}>{root}</span>
      {after && <span className="passage">{after}</span>}
    </h1>
  );
};

/** The sign before an option: A) B) C) D), or D) Y) for Doğru / Yanlış and T) F) for True / False. */
export const signOf = (q: { type: 'mc' | 'tf'; options: string[] }, i: number): string => `${q.type === 'tf' ? q.options[i][0] : LETTERS[i]})`;

/** The red bell on its yellow tile (the same drawing as public/bell.svg). */
export const Bell = ({ size }: { size: string }) => (
  <svg className="bell" aria-hidden="true" viewBox="0 0 100 100" style={{ width: size, height: size }}>
    <rect width="100" height="100" rx="22" fill="#FFC93C" />
    <g transform="translate(9 7) scale(.82)">
      <rect x="43" y="4" width="14" height="30" rx="7" fill="#1A1A1A" />
      <circle cx="50" cy="86" r="9" fill="#1A1A1A" />
      <path d="M50 26C31 26 26 42 25 56C24 67 20 72 13 78L87 78C80 72 76 67 75 56C74 42 69 26 50 26Z" fill="#D7263D" />
      <path d="M58 27C69 31 74 44 75 56C76 67 80 72 87 78L66 78C67 62 66 42 58 27Z" fill="#A81830" />
      <rect x="10" y="74" width="80" height="9" rx="4.5" fill="#A81830" />
    </g>
  </svg>
);

export const Brand = ({ right, back }: { right?: ReactNode; back?: () => void }) => (
  <header className="brand">
    {back && <Back onClick={back} />}
    <span className="brand-name">
      <Bell size="1.5em" />
      Zil Çaldı
    </span>
    <span className="brand-right">{right}</span>
  </header>
);

export const TimeBar = ({ left, of }: { left: number; of: number }) => (
  <div className="time-bar">
    <div style={{ width: `${of > 0 ? (left / of) * 100 : 0}%` }} />
  </div>
);

export const Message = ({ title, back, children }: { title: string; back?: boolean; children?: ReactNode }) => (
  <main className="page narrow center">
    {back && <Back float onClick={goHome} />}
    <Bell size="7rem" />
    <h1>{title}</h1>
    {children}
  </main>
);

export function Picks<T extends string | number>({ label, values, value, show, choose }: { label: string; values: T[]; value: T; show: (v: T) => string; choose: (v: T) => void }) {
  return (
    <section className="block" role="group" aria-label={label}>
      <h2>{label}</h2>
      <div className="picks">
        {values.map((v) => (
          <button key={v} aria-pressed={v === value} onClick={() => choose(v)}>
            {show(v)}
          </button>
        ))}
      </div>
    </section>
  );
}
