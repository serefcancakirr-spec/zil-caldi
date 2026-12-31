// "Sorularım": the teacher's own questions of one subject – list, form and a look at the board. Only the teacher who wrote them can read them.
import { push, ref, remove, serverTimestamp, set } from 'firebase/database';
import { useRef, useState } from 'react';
import { Ask, useBack } from './back.tsx';
import { db } from './firebase.ts';
import { OnBoard, poolTitle, tfWords, Write, type ToSave } from './own-form.tsx';
import { draftOf, emptyDraft, ownList, type Draft, type OwnAll, type OwnQuestion } from './own-model.ts';
import { PasteQuestions } from './paste-questions.tsx';
import { POOLS } from './question-pools.ts';
import { Brand, Offline, Picks, Prompt } from './shared.tsx';

type Form = { id: string; at: number | null; draft: Draft; first: string };
type Look = { question: ToSave };

export function OwnQuestions({ uid, all, start, back }: { uid: string; all: OwnAll | null | undefined; start: string; back: () => void }) {
  const [poolId, setPoolId] = useState(start);
  const [form, setForm] = useState<Form | null>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<OwnQuestion | null>(null);
  const [note, setNote] = useState('');
  const [pasting, setPasting] = useState(false);
  /** The paste page says itself what the way back does; false = close it. */
  const pasteBack = useRef<() => boolean>(() => false);
  const pools = POOLS.map((p) => p.id).filter((id) => id === start || ownList(all, id).length > 0);
  const list = ownList(all, poolId);
  const scroll = useRef(0);

  const edit = (q: OwnQuestion | null) => {
    const draft = q ? draftOf(q) : emptyDraft();
    setNote('');
    setForm({ id: q?.id ?? push(ref(db, `own/${uid}/${poolId}`)).key!, at: q?.at ?? null, draft, first: JSON.stringify(draft) });
    scrollTo(0, 0);
  };
  const show = (question: ToSave) => {
    scroll.current = scrollY;
    setLook({ question });
    scrollTo(0, 0);
  };
  const stepBack = (): boolean => {
    if (look) {
      setLook(null);
      requestAnimationFrame(() => scrollTo(0, scroll.current));
      return true;
    }
    if (pasting) {
      if (!pasteBack.current()) setPasting(false);
      return true;
    }
    if (form) {
      if (JSON.stringify(form.draft) !== form.first) setLeaving(true);
      else setForm(null);
      return true;
    }
    back();
    return false;
  };
  useBack(true, stepBack);

  const title = poolTitle(poolId);
  if (look) return <OnBoard question={look.question} poolId={poolId} back={stepBack} />;
  if (pasting) return <PasteQuestions uid={uid} poolId={poolId} own={list} title={title} back={stepBack} onBack={pasteBack} done={(n) => { setPasting(false); setNote(`${n} soru kaydedildi.`); scrollTo(0, 0); }} />;
  if (form)
    return (
      <>
        {leaving && (
          <Ask title="Kaydetmeden çıkmak istiyor musun?" no="Hayır, yazmaya devam et" stay={() => setLeaving(false)} leave={() => { setLeaving(false); setForm(null); }}>
            Yazdıkların kaybolur.
          </Ask>
        )}
        <Write
          title={title}
          words={tfWords(poolId)}
          fresh={form.at === null}
          draft={form.draft}
          change={(draft) => setForm({ ...form, draft })}
          look={show}
          back={stepBack}
          save={async (saved) => {
            await set(ref(db, `own/${uid}/${poolId}/${form.id}`), { ...saved, at: form.at ?? serverTimestamp() });
            setForm(null);
            setNote('Soru kaydedildi.');
            scrollTo(0, 0);
          }}
        />
      </>
    );
  return (
    <main className="page">
      <Brand back={stepBack} right="Öğretmen" />
      {removing && (
        <Ask title="Bu soruyu silmek istiyor musun?" no="Hayır, kalsın" yes="Evet, sil" stay={() => setRemoving(null)} leave={() => {
          const { id } = removing;
          setRemoving(null);
          remove(ref(db, `own/${uid}/${poolId}/${id}`)).then(() => setNote('Soru silindi.'), () => setNote('Soru silinemedi. Yeniden dene.'));
        }}>
          {removing.prompt.length > 120 ? `${removing.prompt.slice(0, 120)}…` : removing.prompt}
        </Ask>
      )}
      <h1>Sorularım</h1>
      <p>Diğer öğretmenler bu soruları görmez. Hesabında durur, başka tablette de açılır.</p>
      <Picks label="Sınıf ve ders" values={pools} value={poolId} show={(id) => `${poolTitle(id)} · ${ownList(all, id).length}`} choose={(id) => { setPoolId(id); setNote(''); }} />
      {note && <p className="strong" role="status">{note}</p>}
      <button className="btn huge" onClick={() => edit(null)}>
        + Yeni soru yaz
      </button>
      <button className="btn light" onClick={() => { setNote(''); setPasting(true); scrollTo(0, 0); }}>
        Soruları toplu yapıştır
      </button>
      {list.length === 0 && <p>Bu derste henüz sorun yok.</p>}
      {list.map((q) => (
        <section className="card own-question" key={q.id}>
          <Prompt className="prompt" of={q} />
          <p className="small">
            Doğrusu: <strong className="own-right">{q.type === 'mc' ? q.options![0] : tfWords(poolId)[q.correct ?? 0]}</strong>
            {q.topic ? ` · ${q.topic}` : ''}
          </p>
          <div className="two">
            <button className="btn light small-btn" onClick={() => edit(q)}>
              Düzelt
            </button>
            <button className="btn light small-btn" onClick={() => show(q)}>
              Tahtada gör
            </button>
            <button className="btn light small-btn" onClick={() => setRemoving(q)}>
              Sil
            </button>
          </div>
        </section>
      ))}
      <Offline />
    </main>
  );
}
