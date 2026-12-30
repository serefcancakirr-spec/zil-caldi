// The way back: the arrow on the page and the back key of the tablet or phone do the same, and ask first while something is open.
import { useEffect, useRef, type ReactNode } from 'react';

export const Back = ({ onClick, float }: { onClick: () => void; float?: boolean }) => (
  <button className={float ? 'back float' : 'back'} aria-label="Geri" onClick={onClick}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </button>
);

const guarded = () => (history.state as { guard?: boolean } | null)?.guard === true;
/** While active, the back key calls onBack instead of leaving the page. onBack returns true to stay on this screen. */
export function useBack(active: boolean, onBack: () => boolean) {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    if (!active) return;
    const here = location.hash;
    const guard = () => history.pushState({ guard: true }, '');
    if (!guarded()) guard();
    const pop = () => {
      if (guarded() || location.hash !== here) return;
      if (latest.current()) guard();
    };
    addEventListener('popstate', pop);
    return () => {
      removeEventListener('popstate', pop);
      if (guarded() && location.hash === here) history.back();
    };
  }, [active]);
}
/** To the first page, without leaving the guarded step behind. */
export const goHome = () => location.replace('#/');

export function Ask({ title, children, no = 'Hayır, devam et', yes = 'Evet, çık', stay, leave }: { title: string; children: ReactNode; no?: string; yes?: string; stay: () => void; leave: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
  }, []);
  return (
    <dialog className="card ask" ref={box} aria-labelledby="ask-title" onClose={stay}>
      <h2 id="ask-title">{title}</h2>
      <p>{children}</p>
      <button className="btn" onClick={stay}>
        {no}
      </button>
      <button className="btn light" onClick={leave}>
        {yes}
      </button>
    </dialog>
  );
}
