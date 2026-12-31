// The question as the board shows it: used by the board and by the teacher's "Tahtada gör".
import type { ReactNode } from 'react';
import type { GameState } from './game-data.ts';
import { Prompt, signOf } from './look.tsx';
import { isWide, Picture } from './picture.tsx';

/** The largest writing that fits on the slate: `--fit` goes down from 1.2 (or from 1 with data-most="100") until nothing is cut off. */
export const fitted = (slate: HTMLElement | null) => {
  if (!slate) return;
  const measure = () => {
    for (let fit = Number(slate.dataset.most ?? 120); fit >= 44; fit -= 4) {
      slate.style.setProperty('--fit', `${fit / 100}`);
      if (slate.scrollHeight <= slate.clientHeight) return;
    }
  };
  measure();
  void document.fonts.ready.then(measure);
  window.addEventListener('resize', measure);
  return () => window.removeEventListener('resize', measure);
};

/** Long texts get a smaller size so that everything stays on the screen. */
export const sizeOf = (length: number, steps: [number, string][]): string => steps.find(([max]) => length <= max)?.[1] ?? steps[steps.length - 1][1];

export function BoardQuestion({ question: q, photo }: { question: NonNullable<GameState['question']>; photo?: ReactNode }) {
  const longest = Math.max(...q.options.map((o) => o.length));
  // A long text goes over the whole width with the options under it; a list of short lines stays on the left (a teacher's own list may be longer).
  const breaks = q.prompt.split('\n').length - 1;
  const wide = q.own ? q.prompt.length > 150 || breaks > 2 : q.prompt.length > 150 && breaks < 3;
  // The usual sizes, measured too for a teacher's own question: nobody has checked its length on the board.
  const step = (size: string) => (q.own ? `calc(${size} * var(--fit))` : size);
  const tiles = q.options.map((option, i) => (
    <div key={option} className="tile">
      <span className="letter">{signOf(q, i)}</span>
      <span>{option}</span>
    </div>
  ));
  if (q.pic || photo)
    return (
      <div key={q.prompt} ref={fitted} data-most={100} className={`card slate b-img ${q.pic && isWide(q.pic) ? 'b-map' : ''}`}>
        <Prompt of={q} style={{ fontSize: `calc(${sizeOf(q.prompt.length, [[90, '2.6em'], [170, '2.2em'], [9999, '1.9em']])} * var(--fit))` }} />
        {q.pic ? <Picture of={q.pic} className="b-pic" /> : photo}
        <div>
          <div className="b-tiles" style={{ fontSize: `calc(${sizeOf(longest, [[14, '2.4em'], [30, '2.1em'], [50, '1.8em'], [9999, '1.6em']])} * var(--fit))` }}>{tiles}</div>
          <p className="b-label">{q.label}</p>
        </div>
      </div>
    );
  return (
    <div key={`${wide} ${q.prompt}`} ref={wide || q.own ? fitted : undefined} data-most={wide ? undefined : 100} className={`card slate b-question ${wide ? 'wide-one' : ''}`}>
      <div>
        <Prompt of={q} style={{ fontSize: wide ? 'calc(2.3em * var(--fit))' : step(sizeOf(q.prompt.length + 30 * breaks, [[60, '3.6em'], [110, '3em'], [180, '2.5em'], [260, '2.1em'], [9999, '1.75em']])) }} />
        <p className="b-label">{q.label}</p>
      </div>
      <div className="b-tiles" style={{ fontSize: wide ? 'calc(2.05em * var(--fit))' : step(sizeOf(longest, [[24, '2.6em'], [40, '2.2em'], [60, '1.85em'], [9999, '1.65em']])) }}>
        {tiles}
      </div>
    </div>
  );
}
