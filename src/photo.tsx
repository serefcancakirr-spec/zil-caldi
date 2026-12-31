// A teacher's photo in an own question. It is kept as text (a small JPEG) under ownPhotos/<uid>/<place>, apart from the questions,
// and is only loaded where it is shown. During a game the photo of the open question is under games/<code>/photo.
import { useValue } from './shared.tsx';

type Show = { className?: string };
export const Photo = ({ src, className = 'pic' }: Show & { src: string | null | undefined }) =>
  src ? <img className={`${className} photo`} src={src} alt="Öğretmenin eklediği resim" /> : <div className={`${className} photo none`}>{src === null ? 'Resim açılamadı.' : 'Resim geliyor…'}</div>;
export const LivePhoto = ({ code, className }: Show & { code: string }) => <Photo src={useValue<string>(`games/${code}/photo`)} className={className} />;
export const OwnPhoto = ({ uid, place, className }: Show & { uid: string; place: string }) => <Photo src={useValue<string>(`ownPhotos/${uid}/${place}`)} className={className} />;
