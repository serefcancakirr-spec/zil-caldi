// "Hata bildir": a teacher reports a ready question during a game; only the owner of the app reads the reports.
import { push, ref, remove, serverTimestamp, set } from 'firebase/database';
import { useEffect, useRef, useState } from 'react';
import { Ask } from './back.tsx';
import { db } from './firebase.ts';
import { FUN_POOL, targetOf, type PlayQuestion, type SeedQuestion } from './game-model.ts';
import { poolTitle } from './own-form.tsx';
import { loadFun, loadPool } from './question-pools.ts';
import { reportText, KINDS, NOTE_MAX, type Kind, type Report } from './report-model.ts';
import { Brand, Offline, Picks, Prompt, useValue } from './shared.tsx';
import { Picture } from './picture.tsx';

const place = (r: Report) => [r.pool === FUN_POOL ? 'Eğlence sorusu' : poolTitle(r.pool), ...targetOf(r).split('|')].filter(Boolean).join(' · ');
/** Reported since the page was opened: the button then says so. */
const sent = new Set<string>();

export function ReportButton({ uid, poolId, question }: { uid: string; poolId: string; question: PlayQuestion }) {
  const [open, setOpen] = useState(false);
  if (question.own) return null; // the teacher corrects own questions in "Sorularım"
  if (sent.has(question.prompt)) return <p className="small strong" role="status">Bildirildi, teşekkürler ✓</p>;
  return (
    <>
      <button className="btn light small-btn report-open" onClick={() => setOpen(true)}>
        Bu soruda hata var
      </button>
      {open && <ReportBox uid={uid} poolId={question.fun ? FUN_POOL : poolId} question={question} close={() => setOpen(false)} />}
    </>
  );
}

function ReportBox({ uid, poolId, question, close }: { uid: string; poolId: string; question: PlayQuestion; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<Kind | ''>('');
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [id] = useState(() => push(ref(db, 'reports')).key!);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
  }, []);
  const send = async () => {
    if (!kind) return setProblem('Önce ne yanlış, onu seç.');
    setBusy(true);
    const slow = setTimeout(() => setProblem('Bağlantı yavaş ya da yok. Bağlantı gelince gönderilir, oyuna devam edebilirsin.'), 6000);
    try {
      const text = note.trim();
      await set(ref(db, `reports/${id}`), { uid, kind, pool: poolId, prompt: question.prompt, theme: question.theme, ...(question.outcome ? { outcome: question.outcome } : {}), ...(text ? { note: text } : {}), at: serverTimestamp() });
      sent.add(question.prompt);
      close();
    } catch {
      setProblem('Gönderilemedi. İnterneti kontrol edip yeniden dene.');
      setBusy(false);
    } finally {
      clearTimeout(slow);
    }
  };
  return (
    <dialog className="card ask report" ref={box} aria-labelledby="report-title" onClose={close}>
      <h2 id="report-title">Hata bildir</h2>
      <p>{question.prompt.length > 160 ? `${question.prompt.slice(0, 160)}…` : question.prompt}</p>
      <Picks label="Ne yanlış?" values={Object.keys(KINDS) as Kind[]} value={kind as Kind} show={(k) => KINDS[k]} choose={(k) => { setKind(k); setProblem(''); }} />
      <div className="form">
        <label htmlFor="report-note">Not (istersen)</label>
        <textarea id="report-note" rows={2} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <p className="small">Soruyla birlikte adın da uygulamanın sahibine gider. Öğrenci adı yazma.</p>
      {problem && <p className="error" role="alert">{problem}</p>}
      <button className="btn" disabled={busy} onClick={() => void send()}>
        {busy ? 'Gönderiliyor…' : 'Gönder'}
      </button>
      <button className="btn light" onClick={close}>
        Vazgeç
      </button>
    </dialog>
  );
}

const DAY = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
/** For the owner only. */
export function ReportList({ uid, back }: { uid: string; back: () => void }) {
  const reports = useValue<Record<string, Report>>('reports');
  const profiles = useValue<Record<string, { name: string }>>('profiles');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState('');
  const [out, setOut] = useState<string | null>(null);
  const rows = Object.entries(reports ?? {}).sort(([, a], [, b]) => b.at - a.at);
  const copy = () => {
    const text = reportText(rows.map(([, r]) => ({ ...r, place: place(r) })));
    setCopied('');
    Promise.resolve(navigator.clipboard?.writeText(text) ?? Promise.reject()).then(
      () => setNote('Liste kopyalandı.'),
      () => {
        setNote('Kendiliğinden kopyalanamadı. Aşağıdaki yazıya basılı tutup kopyala.');
        setCopied(text);
      },
    );
  };
  return (
    <main className="page">
      <Brand back={back} right="Öğretmen" />
      <h1>Bildirilen sorular</h1>
      <p>Bu sayfayı yalnızca sen görürsün. {reports === undefined ? 'Yükleniyor…' : rows.length === 0 ? 'Bekleyen bildirim yok.' : `${rows.length} bildirim var.`}</p>
      {rows.length > 0 && (
        <>
          <button className="btn huge" onClick={copy}>
            Listeyi kopyala
          </button>
          <p className="small">Öğretmen adları kopyalanmaz. Listeyi Claude’a yapıştır, soruları kontrol edip düzeltsin.</p>
        </>
      )}
      {note && <p className="strong" role="status">{note}</p>}
      {copied && <p className="card address small copied">{copied}</p>}
      {rows.map(([id, r]) => (
        <section className="card own-question" key={id}>
          <div className="row">
            <strong>{KINDS[r.kind] ?? r.kind}</strong>
            <span className="small">
              {r.uid === uid ? 'Sen' : (profiles?.[r.uid]?.name ?? 'Adı yazılmamış öğretmen')} · {DAY.format(r.at)}
            </span>
          </div>
          <p className="small">{place(r)}</p>
          <Prompt className="prompt" of={r} />
          {r.note && <p>Not: {r.note}</p>}
          <Whole report={r} />
          <div className="two">
            <button className="btn light small-btn" onClick={() => setOut(id)}>
              Düzeltildi, sil
            </button>
          </div>
        </section>
      ))}
      {out && (
        <Ask
          title="Bu bildirim silinsin mi?"
          no="Hayır, kalsın"
          yes="Evet, sil"
          stay={() => setOut(null)}
          leave={() => {
            remove(ref(db, `reports/${out}`)).then(() => setNote('Bildirim silindi.'), () => setNote('Silinemedi. Yeniden dene.'));
            setOut(null);
          }}
        >
          Yalnızca bildirim silinir, soru oyunda kalır.
        </Ask>
      )}
      <Offline />
    </main>
  );
}

/** Options and explanation as they are in the app now. */
function Whole({ report }: { report: Report }) {
  const [q, setQ] = useState<SeedQuestion | null | undefined>(undefined);
  const load = () => {
    if (q !== undefined) return;
    const all: Promise<SeedQuestion[]> = report.pool === FUN_POOL ? loadFun() : loadPool(report.pool).then((p) => p.questions);
    all.then((list) => setQ(list.find((x) => x.prompt === report.prompt) ?? null), () => setQ(null));
  };
  return (
    <details onToggle={load}>
      <summary>Soruyu gör</summary>
      {q === null && <p>Bu soru uygulamada artık böyle geçmiyor. Düzeltilmiş ya da çıkarılmış olabilir.</p>}
      {q && (
        <>
          <Picture of={q.pic} />
          <ul className="whole">
            {q.options.map((option, i) => {
              const right = i === (q.type === 'tf' ? q.correct : 0);
              return (
                <li key={option} className={right ? 'own-right' : ''}>
                  {option} {right && '✓'}
                </li>
              );
            })}
          </ul>
          <p className="small">Açıklama: {q.explanation}</p>
        </>
      )}
    </details>
  );
}
