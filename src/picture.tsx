// The drawing of a question, on every screen that shows the question.
import type { Pic } from './game-model.ts';

// Own small files with a hash in their names: loaded when a question needs them, kept by the service worker.
const files = import.meta.glob<string>('./pictures/*.svg', { query: '?url&no-inline', import: 'default', eager: true });
/** A map needs more width than the other drawings. */
export const isWide = (pic: Pic): boolean => pic.name.includes('-harita-');
export const Picture = ({ of, className = 'pic' }: { of?: Pic; className?: string }) =>
  of && files[`./pictures/${of.name}.svg`] ? <img className={`${className} ${isWide(of) ? 'wide-pic' : ''}`} src={files[`./pictures/${of.name}.svg`]} alt={of.alt} /> : null;
