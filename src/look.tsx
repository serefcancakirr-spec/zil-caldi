// Small pieces of the look, without Firebase: the solo practice page uses only these.
import type { ReactNode } from 'react';
import { Back, goHome } from './back.tsx';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** The sign before an option: A) B) C) D), or D) Y) for Doğru / Yanlış. */
export const signOf = (type: 'mc' | 'tf', i: number): string => `${(type === 'tf' ? ['D', 'Y'] : LETTERS)[i]})`;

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
