// "Soruları toplu yapıştır": paste a text, look at the questions found in it, save the ready ones.
import { push, ref, update } from 'firebase/database';
import { useState, type RefObject } from 'react';
import { Ask } from './back.tsx';
import { db, serverNow } from './firebase.ts';
import { OnBoard, tfWords, Write, type ToSave } from './own-form.tsx';
import { checkDraft, LIMITS, type Draft, type OwnQuestion } from './own-model.ts';
import { dropped, findQuestions, markSame, MAX_PASTED, stillTo, toDraft, type Found } from './paste-model.ts';
import { Brand, Offline, Prompt } from './shared.tsx';

/** `topic` only when this one question got another topic in its own form. */
type Item = Found & { id: number; out: boolean; topic?: string };

export function PasteQuestions({ uid, poolId, own, title, back, onBack, done }: { uid: string; poolId: string; own: OwnQuestion[]; title: string; back: () => void; onBack: RefObject<() => boolean>; done: (count: number) => void }) {
  const [text, setText] = useState('');
  const [items, setItems] = useState<Item[] | null>(null);
  const [more, setMore] = useState(0);
  const [topic, setTopic] = useState('');
  const [edit, setEdit] = useState<{ id: number; draft: Draft; first: string } | null>(null);
  const [look, setLook] = useState<ToSave | null>(null);
  const [touched, setTouched] = useState(false);
  const [asking, setAsking] = useState<'' | 'text' | 'items' | 'form'>('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  onBack.current = () => {
    if (look) setLook(null);
    else if (edit) {
      if (JSON.stringify(edit.draft) !== edit.first) setAsking('form');
      else setEdit(null);
    } else if (items) {
      if (touched) setAsking('items');
      else setItems(null);
    } else if (text.trim()) setAsking('text');
    else return false;
    return true;
  };
  const leave = () => {
    setAsking('');
    if (asking === 'form') setEdit(null);
    if (asking === 'items') {
      setItems(null);
      setTouched(false);
    }
    if (asking === 'text') {
      setText('');
      onBack.current = () => false;
      back();
    }
  };
  const ask = asking && (
    <Ask title={asking === 'items' ? 'Metne dönmek istiyor musun?' : 'Kaydetmeden çıkmak istiyor musun?'} no="Hayır, devam et" yes={asking === 'items' ? 'Evet, metne dön' : 'Evet, çık'} stay={() => setAsking('')} leave={leave}>
      {asking === 'items' ? 'Bu ekranda yaptığın seçimler silinir, yapıştırdığın metin kalır.' : 'Yazdıkların kaybolur.'}
    </Ask>
  );
  const change = (id: number, part: Partial<Item>) => {
    setTouched(true);
    setProblem('');
    setItems((old) => old && old.map((q) => (q.id === id ? { ...q, ...part } : q)));
  };

  if (look) return <OnBoard question={look} poolId={poolId} back={back} />;
  if (edit)
    return (
      <>
        {ask}
        <Write
          title={title}
          words={tfWords(poolId)}
          fresh={false}
          saveText="Tamam"
          draft={edit.draft}
          change={(draft) => setEdit({ ...edit, draft })}
          look={(q) => { setLook(q); scrollTo(0, 0); }}
          back={back}
          save={async () => {
            const { type, prompt, options, right, explanation, topic: mine } = edit.draft;
            change(edit.id, { type, prompt, options: type === 'mc' ? options : [], right, explanation, doubt: '', topic: mine.trim() && mine !== topic ? mine : undefined });
            scrollTo(0, 0);
            setEdit(null);
          }}
        />
      </>
    );
  if (!items)
    return (
      <main className="page">
        <Brand back={back} right={title} />
        {ask}
        <h1>Soruları toplu yapıştır</h1>
        <div className="form">
          <label htmlFor="pasted">Sorularını Word, PDF ya da WhatsApp’tan kopyala, buraya yapıştır. Bir seferde en çok {MAX_PASTED} soru.</label>
          <textarea id="pasted" rows={11} maxLength={60000} value={text} onChange={(e) => { setText(e.target.value); setProblem(''); }} />
        </div>
        {problem && <p className="error" role="alert">{problem}</p>}
        <button
          className="btn huge"
          disabled={!text.trim()}
          onClick={() => {
            const got = findQuestions(text);
            if (!got.found.some((q) => q.options.length > 0 || q.type === 'tf')) return setProblem('Soru bulunamadı. Soruların numarayla, seçeneklerin A) B) C) D) ile başladığına bak.');
            const all = markSame(got.found, own).map((q, id) => ({ ...q, id, out: false }));
            // What needs a look comes first; this order stays while the teacher works on the page.
            setItems([...all.filter(stillTo), ...all.filter((q) => !stillTo(q))]);
            setMore(got.more);
            setTouched(false);
            scrollTo(0, 0);
          }}
        >
          Soruları ayır
        </button>
        <section className="card how block">
          <h2>Nasıl yazılmalı?</h2>
          <ul>
            <li>Her soru bir numarayla başlasın: 1. ya da 1)</li>
            <li>Seçenekler A) B) C) D) diye yazılsın. Alt alta ya da yan yana olabilir.</li>
            <li>Doğru cevap sorunun altında “Cevap: B” diye ya da en sonda “1-B 2-C” diye yazılabilir.</li>
          </ul>
          <p className="small">Resimler, tablolar ve altı çizili yazılar alınamaz. Gerçek kişi adı ve kişisel bilgi yapıştırma.</p>
        </section>
      </main>
    );

  const taken = items.filter((q) => !q.out), ready = taken.filter((q) => !stillTo(q)), open = taken.length - ready.length;
  const save = async () => {
    setBusy(true);
    const slow = setTimeout(() => setProblem('Bağlantı yavaş ya da yok. Bu sayfayı kapatma; bağlantı gelince sorular kaydedilir.'), 6000);
    try {
      const place = `own/${uid}/${poolId}`, now = serverNow() - 10000;
      const rows = [...ready].sort((a, b) => a.id - b.id).map((q, i) => {
        const result = checkDraft(toDraft(q, q.topic ?? topic));
        if ('problem' in result) throw new Error(result.problem);
        return [push(ref(db, place)).key!, { ...result.saved, at: now - i }] as const; // one millisecond apart: the list keeps the order of the text
      });
      await update(ref(db, place), Object.fromEntries(rows));
      done(rows.length);
    } catch {
      setProblem('Sorular kaydedilemedi. İnterneti kontrol edip yeniden dene.');
      setBusy(false);
    } finally {
      clearTimeout(slow);
    }
  };
  return (
    <main className="page">
      <Brand back={back} right={title} />
      {ask}
      <h1>{items.length} soru bulundu</h1>
      <p className="lead">
        {open === 0 ? `${ready.length} soru hazır.` : `${ready.length} soru hazır, ${open} soruya bakman gerekiyor.`} Henüz hiçbiri kaydedilmedi.
      </p>
      {more > 0 && <p className="error">Metinde {more} soru daha var. Bunları kaydettikten sonra kalanları ayrıca yapıştır.</p>}
      <div className="form">
        <label htmlFor="all-topic">Hepsinin konusu (istersen)</label>
        <input id="all-topic" autoComplete="off" maxLength={LIMITS.topic} placeholder="Örneğin Geniş zaman" value={topic} onChange={(e) => setTopic(e.target.value)} />
      </div>
      {items.map((q) => {
        const todo = stillTo(q), gone = dropped(q);
        const options = q.type === 'tf' ? tfWords(poolId) : q.options;
        return (
          <section key={q.id} className={`card found ${q.out ? 'out' : todo ? 'todo' : ''}`} data-no={q.no}>
            <p className="found-head">
              <span>{q.no}. soru</span>
              <span>{q.out ? 'Alınmayacak' : todo || 'Hazır ✓'}</span>
            </p>
            <Prompt className="prompt" of={q} />
            <div>
              {options.map((option, i) => (
                <label className={`found-option ${q.right === i ? 'on' : ''} ${gone === i ? 'gone' : ''}`} key={i}>
                  <input type="radio" name={`right-${q.id}`} aria-label={`${q.no}. sorunun doğru cevabı: ${q.type === 'tf' ? option : 'ABCDE'[i]}`} checked={q.right === i} onChange={() => change(q.id, { right: i })} />
                  <span>{q.type === 'tf' ? option : `${'ABCDE'[i]}) ${option ?? ''}`}</span>
                </label>
              ))}
            </div>
            {gone >= 0 && <p className="small">Oyunda dört seçenek olur: {'ABCDE'[gone]} seçeneği çıkarıldı.</p>}
            <div className="two">
              {q.out ? (
                <button className="btn light small-btn" onClick={() => change(q.id, { out: false })}>
                  Geri al
                </button>
              ) : (
                <>
                  {q.doubt && q.right !== null && todo && (
                    <button className="btn small-btn" onClick={() => change(q.id, { doubt: '' })}>
                      Böyle al
                    </button>
                  )}
                  <button className="btn light small-btn" onClick={() => { const draft = toDraft(q, q.topic ?? topic); setEdit({ id: q.id, draft, first: JSON.stringify(draft) }); scrollTo(0, 0); }}>
                    Düzelt
                  </button>
                  <button className="btn light small-btn" onClick={() => change(q.id, { out: true })}>
                    Bunu alma
                  </button>
                </>
              )}
            </div>
          </section>
        );
      })}
      <div className="bottom">
        {problem && <p className="error" role="alert">{problem}</p>}
        {open > 0 && <p className="small">Pembe çerçeveli {open} soru kaydedilmez.</p>}
        <button className="btn huge" disabled={busy || ready.length === 0} onClick={() => void save()}>
          {busy ? 'Kaydediliyor…' : `${ready.length} soruyu kaydet`}
        </button>
      </div>
      <Offline />
    </main>
  );
}
