// Who may open games: a new teacher asks, the owner of the app says yes or no; anyone on the list can invite a colleague.
import { signOut, type User } from 'firebase/auth';
import { ref, remove, serverTimestamp, set, update } from 'firebase/database';
import { useEffect, useRef, useState } from 'react';
import { Ask } from './back.tsx';
import { auth, db } from './firebase.ts';
import { AddressQr } from './qr.tsx';
import { Brand, Message, useValue } from './shared.tsx';

export type Request = { name: string; subject: string; email: string; at: number };
type Profile = { name: string; subject: string };
const MAX = 40;
const tidy = (text: string) => text.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX);

// Only a note on this device: this teacher has asked, so greet them once when the answer is yes.
const ASKED = 'zil-caldi:asked:v1';
export const hasAsked = (): boolean => {
  try {
    return localStorage.getItem(ASKED) !== null;
  } catch {
    return false;
  }
};
export const noteAsked = (on: boolean): void => {
  try {
    if (on) localStorage.setItem(ASKED, '1');
    else localStorage.removeItem(ASKED);
  } catch {
    // Not important: the greeting is left out.
  }
};

export function AskToJoin({ user }: { user: User }) {
  const path = `requests/${user.uid}`;
  const request = useValue<Request>(path);
  const [name, setName] = useState(user.displayName ?? '');
  const [subject, setSubject] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (was.current && request === null) setNote('İsteğin kabul edilmedi. Bir yanlışlık olduysa uygulamanın sahibiyle konuş.');
    was.current = !!request;
  }, [request]);

  const out = (
    <button className="quiet" onClick={() => void signOut(auth)}>
      Çıkış yap
    </button>
  );
  if (request === undefined) return <Message title="Bağlanıyor…" />;
  if (request)
    return (
      <Message title="İsteğin gönderildi" back>
        <p className="lead">Onaylanınca bu sayfa kendiliğinden açılır. Beklemek zorunda değilsin, sonra yeniden gelebilirsin.</p>
        {note && <p className="error" role="alert">{note}</p>}
        <a className="btn light" href="#/nasil">
          Nasıl kullanılır?
        </a>
        <button
          className="btn light"
          onClick={() => {
            was.current = false;
            remove(ref(db, path)).then(() => noteAsked(false), () => setNote('Geri alınamadı. Yeniden dene.'));
          }}
        >
          İsteğimi geri al
        </button>
        {out}
      </Message>
    );

  const send = async () => {
    const wanted = { name: tidy(name), subject: tidy(subject) };
    if (wanted.name.length < 2 || wanted.subject.length < 2) return setNote('Adını ve branşını yaz.');
    setBusy(true);
    setNote('');
    try {
      await set(ref(db, path), { ...wanted, email: user.email, at: serverTimestamp() });
      noteAsked(true);
    } catch {
      setNote('İsteğin gönderilemedi. İnterneti kontrol edip yeniden dene.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Message title="Hoş geldin!" back>
      <p className="lead">Oyun açabilmen için uygulamanın sahibinin seni onaylaması gerekiyor.</p>
      <form
        className="card form"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label htmlFor="who">Adın ve soyadın</label>
        <input id="who" autoComplete="name" maxLength={MAX} value={name} onChange={(e) => setName(e.target.value)} />
        <label htmlFor="what">Branşın</label>
        <input id="what" autoComplete="off" maxLength={MAX} value={subject} onChange={(e) => setSubject(e.target.value)} />
        <p className="small">Adını, branşını ve Google e-posta adresini yalnızca uygulamanın sahibi görür. E-posta adresin istek sonuçlanınca listeden silinir.</p>
        {note && <p className="error" role="alert">{note}</p>}
        <button className="btn" disabled={busy}>
          Katılmak istiyorum
        </button>
      </form>
      {out}
    </Message>
  );
}

/** For the owner only. */
export function TeacherList({ uid, back, invite }: { uid: string; back: () => void; invite: () => void }) {
  const requests = useValue<Record<string, Request>>('requests');
  const teachers = useValue<Record<string, true>>('teachers');
  const profiles = useValue<Record<string, Profile>>('profiles');
  const [error, setError] = useState('');
  const [out, setOut] = useState<string | null>(null);
  const change = (values: Record<string, unknown>) => {
    setError('');
    update(ref(db), values).catch(() => setError('Kaydedilemedi. İnterneti kontrol edip yeniden dene.'));
  };
  const waiting = Object.entries(requests ?? {}).sort(([, a], [, b]) => a.at - b.at);
  const others = Object.keys(teachers ?? {}).filter((id) => id !== uid);
  const nameOf = (id: string) => profiles?.[id]?.name ?? 'Adı yazılmamış öğretmen';
  return (
    <main className="page">
      <Brand back={back} right="Öğretmen" />
      <h1>Öğretmenler</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <section className="card block">
        <h2>Katılmak isteyenler</h2>
        {waiting.length === 0 && <p>Şu anda bekleyen istek yok.</p>}
        {waiting.map(([id, r]) => (
          <div className="request" key={id}>
            <strong>{r.name}</strong>
            <span className="small">{r.subject}</span>
            <span className="small address">{r.email}</span>
            <div className="two">
              <button className="btn small-btn" aria-label={`${r.name}, onayla`} onClick={() => change({ [`teachers/${id}`]: true, [`profiles/${id}`]: { name: r.name, subject: r.subject }, [`requests/${id}`]: null })}>
                Onayla
              </button>
              <button className="btn light small-btn" aria-label={`${r.name}, reddet`} onClick={() => change({ [`requests/${id}`]: null })}>
                Reddet
              </button>
            </div>
          </div>
        ))}
      </section>
      <section className="card block">
        <h2>Oyun açabilenler</h2>
        <div>
          <strong>Sen</strong>
          <br />
          <span className="small">Uygulamanın sahibi</span>
        </div>
        {others.map((id) => (
          <div className="line" key={id}>
            <span>
              <strong>{nameOf(id)}</strong>
              <br />
              <span className="small address">{profiles?.[id]?.subject ?? `Kod: ${id}`}</span>
            </span>
            <button className="btn light small-btn" aria-label={`${nameOf(id)}, çıkar`} onClick={() => setOut(id)}>
              Çıkar
            </button>
          </div>
        ))}
      </section>
      <button className="btn" onClick={invite}>
        Öğretmen davet et
      </button>
      {out && (
        <Ask
          title={`${nameOf(out)} listeden çıkarılsın mı?`}
          no="Hayır, kalsın"
          yes="Evet, çıkar"
          stay={() => setOut(null)}
          leave={() => {
            change({ [`teachers/${out}`]: null, [`profiles/${out}`]: null });
            setOut(null);
          }}
        >
          Artık oyun açamaz. İsterse yeniden katılma isteği gönderebilir.
        </Ask>
      )}
    </main>
  );
}

export function Invite({ uid, owner, back }: { uid: string; owner: boolean; back: () => void }) {
  const [note, setNote] = useState('');
  return (
    <main className="page narrow">
      <Brand back={back} right="Öğretmen" />
      <h1>Öğretmen davet et</h1>
      <section className="card">
        <p>Öğretmen arkadaşın karekodu okutsun, Google ile girip katılma isteği göndersin.</p>
        <AddressQr page="ogretmen" alt="Öğretmen davet karekodu" file="zil-caldi-ogretmen-karekod.png" />
      </section>
      <p className="small">Bu karekodu öğrencilere verme. Onlar için ayrı karekod var.</p>
      {!owner && (
        <details>
          <summary>Uygulamanın sahibi misin?</summary>
          <p className="small">Firebase’de “owner” değeri olarak yazılacak kodun:</p>
          <p className="card uid">{uid}</p>
          <button className="btn light small-btn" style={{ marginTop: 14 }} onClick={() => void Promise.resolve(navigator.clipboard?.writeText(uid) ?? Promise.reject()).then(() => setNote('Kod kopyalandı.'), () => setNote('Kopyalanamadı. Koda basılı tutup kopyala.'))}>
            Kodu kopyala
          </button>
          <p className="small" role="status">
            {note}
          </p>
        </details>
      )}
    </main>
  );
}
