// "Sorularım": the teacher's own questions of one subject – list, form and a look at the board. Only the teacher who wrote them can read them.
import { push, ref, remove, serverTimestamp, set } from 'firebase/database';
import { useMemo, useRef, useState } from 'react';
import { Ask, useBack } from './back.tsx';
import { BoardQuestion } from './board-question.tsx';
import { db } from './firebase.ts';
import { labelOf, prepare } from './game-model.ts';
import { checkDraft, draftOf, emptyDraft, LIMITS, ownList, seedOf, type Draft, type OwnAll, type OwnQuestion, type OwnSaved } from './own-model.ts';
import { POOLS } from './question-pools.ts';
import { Brand, LETTERS, Offline, Picks, Prompt } from './shared.tsx';

export const poolTitle = (id: string): string => {
  const pool = POOLS.find((p) => p.id === id);
  return pool ? `${pool.grade}. sınıf ${pool.subject}` : id;
};
const tfWords = (poolId: string) => (poolId.endsWith('-ingilizce') ? ['True', 'False'] : ['Doğru', 'Yanlış']);

type Form = { id: string; at: number | null; draft: Draft; first: string };
type Look = { question: Omit<OwnSaved, 'at'> };

export function OwnQuestions({ uid, all, start, back }: { uid: string; all: OwnAll | null | undefined; start: string; back: () => void }) {
  const [poolId, setPoolId] = useState(start);
  const [form, setForm] = useState<Form | null>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<OwnQuestion | null>(null);
  const [note, setNote] = useState('');
  const pools = POOLS.map((p) => p.id).filter((id) => id === start || ownList(all, id).length > 0);
  const list = ownList(all, poolId);
  const scroll = useRef(0);

  const edit = (q: OwnQuestion | null) => {
    const draft = q ? draftOf(q) : emptyDraft();
    setNote('');
    setForm({ id: q?.id ?? push(ref(db, `own/${uid}/${poolId}`)).key!, at: q?.at ?? null, draft, first: JSON.stringify(draft) });
    scrollTo(0, 0);
  };
  const show = (question: Look['question']) => {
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

function Write({ title, words, fresh, draft, change, look, save, back }: { title: string; words: string[]; fresh: boolean; draft: Draft; change: (draft: Draft) => void; look: (q: Look['question']) => void; save: (q: Look['question']) => Promise<void>; back: () => void }) {
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const put = (part: Partial<Draft>) => {
    setProblem('');
    change({ ...draft, ...part });
  };
  const checked = async (then: (q: Look['question']) => void | Promise<void>) => {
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
          {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
      <Offline />
    </main>
  );
}

/** The question on a small 1280 × 720 board, made smaller to the width of the page. */
function OnBoard({ question, poolId, back }: { question: Look['question']; poolId: string; back: () => void }) {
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
          <BoardQuestion question={{ type: played.type, prompt: played.prompt, options: played.options, label: labelOf(played, poolTitle(poolId)), own: true }} />
        </div>
      </div>
      <p>Seçeneklerin yeri her oyunda karışır.</p>
      <button className="btn" onClick={back}>
        Geri dön
      </button>
    </main>
  );
}
