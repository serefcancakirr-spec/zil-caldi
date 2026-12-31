// The form for one own question and the look at the board.
import { useMemo, useRef, useState } from 'react';
import { BoardQuestion } from './board-question.tsx';
import { Choose } from './crop-photo.tsx';
import { labelOf, prepare } from './game-model.ts';
import { checkDraft, LIMITS, PHOTOS, seedOf, type Draft, type DraftPhoto, type OwnSaved } from './own-model.ts';
import { OwnPhoto, Photo } from './photo.tsx';
import { POOLS } from './question-pools.ts';
import { Brand, LETTERS, Offline, Picks } from './shared.tsx';

export type ToSave = Omit<OwnSaved, 'at'>;
export const poolTitle = (id: string): string => {
  const pool = POOLS.find((p) => p.id === id);
  return pool ? `${pool.grade}. sınıf ${pool.subject}` : id;
};
export const tfWords = (poolId: string) => (poolId.endsWith('-ingilizce') ? ['True', 'False'] : ['Doğru', 'Yanlış']);

/** The photo of the question on the form, new or saved. */
const DraftPicture = ({ uid, photo, className }: { uid: string; photo: DraftPhoto; className?: string }) => ('data' in photo ? <Photo src={photo.data} className={className} /> : <OwnPhoto uid={uid} place={photo.place} className={className} />);
/** Photos on the form: how many are kept, whether this question holds a place already, and what opens the crop page. */
type Photos = { uid: string; used: number; own: boolean; pick: (file: File) => void };

export function Write({ photos, title, words, fresh, draft, change, look, save, back, saveText = 'Kaydet' }: { photos?: Photos; saveText?: string; title: string; words: string[]; fresh: boolean; draft: Draft; change: (draft: Draft) => void; look: (q: ToSave) => void; save: (q: ToSave) => Promise<void>; back: () => void }) {
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const put = (part: Partial<Draft>) => {
    setProblem('');
    change({ ...draft, ...part });
  };
  const checked = async (then: (q: ToSave) => void | Promise<void>) => {
    const result = checkDraft(draft);
    if ('problem' in result) return setProblem(result.problem);
    await then(result.saved);
  };
  const press = () =>
    checked(async (q) => {
      setBusy(true);
      // Without internet the database waits silently: say so.
      const slow = setTimeout(() => setProblem('Bağlantı yavaş ya da yok. Bu sayfayı kapatma; bağlantı gelince soru kaydedilir.'), 6000);
      try {
        await save(q);
      } catch {
        setProblem('Soru kaydedilemedi. Uygulamanın sahibi Firebase kurallarını yenilemeli. Yazdıkların burada duruyor.');
        setBusy(false);
      } finally {
        clearTimeout(slow);
      }
    });
  const mark = (i: number, name: string) => <input type="radio" name="right" aria-label={`Doğru cevap: ${name}`} checked={draft.right === i} onChange={() => put({ right: i })} />;
  return (
    <main className="page">
      <Brand back={back} right={title} />
      <h1>{fresh ? 'Yeni soru' : 'Soruyu düzelt'}</h1>
      <Picks label="Soru türü" values={['mc', 'tf'] as const} value={draft.type} show={(t) => (t === 'mc' ? 'Dört seçenek' : words.join(' / '))} choose={(type) => type !== draft.type && put({ type, right: null })} />
      <div className="form own-form">
        <label htmlFor="own-prompt">{draft.type === 'mc' ? 'Soru' : 'Cümle'}</label>
        <textarea id="own-prompt" rows={3} maxLength={LIMITS.prompt} value={draft.prompt} onChange={(e) => put({ prompt: e.target.value })} />
        <p className="small">Gerçek kişi adı ve kişisel bilgi yazma.</p>
        {photos && (
          <section className={`own-photo ${draft.photo ? 'has' : ''}`} aria-label="Resim">
            <h2>Resim (istersen)</h2>
            {draft.photo ? (
              <div className="own-photo-box">
                <DraftPicture uid={photos.uid} photo={draft.photo} className="thumb" />
                <div>
                  <p className="small">Resim, soruyla birlikte tahtada ve telefonda görünür.</p>
                  <Choose small text="Değiştir" pick={photos.pick} />
                  <button className="btn light small-btn" onClick={() => put({ photo: undefined })}>
                    Resmi kaldır
                  </button>
                </div>
              </div>
            ) : photos.used >= PHOTOS && !photos.own ? (
              <p className="own-photo-box">{PHOTOS} resimlik yerin doldu. Yeni resim için eski bir sorudaki resmi kaldır.</p>
            ) : (
              <div className="own-photo-box">
                <div className="two own-buttons">
                  <Choose text="Fotoğraf çek" camera pick={photos.pick} />
                  <Choose text="Galeriden seç" pick={photos.pick} />
                </div>
                <p className="small">
                  Çizdiğin şekil, deney düzeneği, harita… Hesabında {PHOTOS} resimlik yer var, {photos.used} tanesi dolu.
                </p>
              </div>
            )}
          </section>
        )}
        {draft.type === 'mc' ? (
          <fieldset>
            <legend>Seçenekler</legend>
            <p className="small">Doğru cevabın yanındaki yuvarlağa dokun. Oyunda seçeneklerin yeri karışır.</p>
            {draft.options.map((option, i) => (
              <div className={`own-option ${draft.right === i ? 'on' : ''}`} key={i}>
                <label className="own-mark">
                  {mark(i, LETTERS[i])}
                  <span className="letter">{LETTERS[i]})</span>
                </label>
                <input aria-label={`${LETTERS[i]} seçeneği`} autoComplete="off" maxLength={LIMITS.option} value={option} onChange={(e) => put({ options: draft.options.map((o, n) => (n === i ? e.target.value : o)) })} />
              </div>
            ))}
          </fieldset>
        ) : (
          <fieldset>
            <legend>Bu cümle</legend>
            {words.map((word, i) => (
              <label className="own-mark wide" key={word}>
                {mark(i, word)}
                <span>{word}</span>
              </label>
            ))}
          </fieldset>
        )}
        <label htmlFor="own-explanation">Açıklama (istersen)</label>
        <textarea id="own-explanation" rows={2} maxLength={LIMITS.explanation} placeholder="Cevaptan sonra tahtada görünür" value={draft.explanation} onChange={(e) => put({ explanation: e.target.value })} />
        <label htmlFor="own-topic">Konu (istersen)</label>
        <input id="own-topic" autoComplete="off" maxLength={LIMITS.topic} placeholder="Örneğin Geniş zaman" value={draft.topic} onChange={(e) => put({ topic: e.target.value })} />
      </div>
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
      <div className="two own-buttons">
        <button className="btn light" onClick={() => void checked(look)}>
          Tahtada gör
        </button>
        <button className="btn" disabled={busy} onClick={() => void press()}>
          {busy ? 'Kaydediliyor…' : saveText}
        </button>
      </div>
      <Offline />
    </main>
  );
}

/** The question on a small 1280 × 720 board, made smaller to the width of the page. */
export function OnBoard({ question, poolId, back, uid = '', photo }: { question: ToSave; poolId: string; back: () => void; uid?: string; photo?: DraftPhoto }) {
  const [width, setWidth] = useState(0);
  const played = useMemo(() => prepare(seedOf(question), poolId), [question, poolId]);
  const measure = (box: HTMLDivElement | null) => {
    if (!box) return;
    const watch = new ResizeObserver(() => setWidth(box.clientWidth));
    watch.observe(box);
    return () => watch.disconnect();
  };
  const box = useRef(measure);
  return (
    <main className="page">
      <Brand back={back} right={poolTitle(poolId)} />
      <h1>Tahtada böyle görünür</h1>
      <div className="mini" ref={box.current} style={{ height: (width * 720) / 1280 }}>
        <div className="board" style={{ width: 1280, height: 720, fontSize: 16, transform: `scale(${width / 1280})` }}>
          <Brand right="Soru 1 / 10" />
          <BoardQuestion question={{ type: played.type, prompt: played.prompt, options: played.options, label: labelOf(played, poolTitle(poolId)), own: true }} photo={photo && <DraftPicture uid={uid} photo={photo} className="b-pic" />} />
        </div>
      </div>
      <p>Seçeneklerin yeri her oyunda karışır.</p>
      <button className="btn" onClick={back}>
        Geri dön
      </button>
    </main>
  );
}
