// "Sonucu PDF yap": the class result as one sheet for the print page of the tablet. No nicknames, no ranking; nothing is saved or sent.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { HostGame, HostView } from './host-game.ts';
import { Picture } from './picture.tsx';
import { OwnPhoto } from './photo.tsx';

const NOTE_MAX = 60;
const share = (right: number, answered: number) => Math.round((100 * right) / answered);

export function ResultPaper({ view, game }: { view: HostView; game: HostGame }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn huge" onClick={() => setOpen(true)}>
        Sonucu PDF yap
      </button>
      {open && <Box view={view} game={game} close={() => setOpen(false)} />}
    </>
  );
}

function Box({ view, game, close }: { view: HostView; game: HostGame; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState('');
  const [day] = useState(() => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()));
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
    // The title of the page is the name offered for the file. Android goes on after print() at once, so it stays until the window is closed.
    const before = document.title;
    document.title = `Zil Çaldı - ${view.state.title} - ${day}`;
    return () => {
      document.title = before;
    };
  }, [day, view.state.title]);
  return (
    <>
      <dialog className="card ask report" ref={box} aria-labelledby="paper-title" onClose={close}>
        <h2 id="paper-title">Sonucu PDF yap</h2>
        <div className="form">
          <label htmlFor="paper-note">Sınıf ya da not (istersen)</label>
          <input id="paper-note" autoComplete="off" maxLength={NOTE_MAX} placeholder="Örneğin 9-A, 1. tekrar" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <p>
          Kâğıtta sınıfın genel sonucu, konulara göre durum ve en çok yanlış yapılan sorular olur. <strong>Takma adlar ve sıralama yazılmaz.</strong>
        </p>
        <p className="small">Açılan sayfada “PDF olarak kaydet”i seç, sonra kaydet. Yazıcın varsa doğrudan da yazdırabilirsin.</p>
        <button className="btn" onClick={() => window.print()}>
          PDF sayfasını aç
        </button>
        <button className="btn light" onClick={close}>
          Kapat
        </button>
      </dialog>
      {createPortal(<Paper view={view} game={game} note={note.trim()} day={day} />, document.body)}
    </>
  );
}

/** Hidden on the screen, alone on the printed page. */
function Paper({ view, game, note, day }: { view: HostView; game: HostGame; note: string; day: string }) {
  const { state, targets, hard, outcomes, names } = view;
  const answered = targets.reduce((sum, t) => sum + t.answered, 0), right = targets.reduce((sum, t) => sum + t.right, 0);
  return (
    <article className="paper" lang="tr" aria-hidden="true">
      <header>
        <div>
          <h1>{state.title}</h1>
          <p>{[note, day].filter(Boolean).join(' · ')}</p>
        </div>
        <p className="paper-name">
          <img src="bell.svg" alt="" /> Zil Çaldı
        </p>
      </header>
      <div className="paper-facts">
        <p>
          <b>{Object.keys(names).length}</b> oyuncu
        </p>
        <p>
          <b>{state.total}</b> soru
        </p>
        <p>
          <b>%{share(right, answered)}</b> doğru cevap ({answered} cevaptan {right})
        </p>
      </div>
      <h2>{targets.some((t) => t.outcome) ? 'Öğrenme çıktılarına göre sınıf' : 'Konulara göre sınıf'}</h2>
      {targets.map((t) => {
        const weak = t.right / t.answered < 0.6;
        return (
          <div className="paper-row" key={t.target}>
            <span>
              <b>{t.outcome ?? t.theme}</b> {t.outcome ? outcomes[t.outcome] || t.theme : ''}
            </span>
            <span>
              <span className="paper-bar">
                <i style={{ width: `${share(t.right, t.answered)}%` }} />
              </span>
              <small>
                {t.answered} cevaptan {t.right} doğru
              </small>
            </span>
            <span className={weak ? 'paper-weak' : ''}>
              %{share(t.right, t.answered)}
              {weak && (
                <>
                  <br />
                  Tekrar edilmeli
                </>
              )}
            </span>
          </div>
        );
      })}
      {hard.length > 0 && <h2>En çok yanlış yapılan sorular</h2>}
      {hard.map((h) => (
        <div className="paper-question" key={h.index}>
          <p>{h.prompt}</p>
          <Picture of={game.question(h.index)?.pic} className="paper-pic" />
          {game.question(h.index)?.photo && <OwnPhoto uid={game.uid} place={game.question(h.index)!.photo!} className="paper-pic" />}
          <p>
            <b>Doğrusu:</b> {h.answer} · {h.answered} cevaptan {h.right} doğru
          </p>
          <small>{game.question(h.index)?.explanation}</small>
        </div>
      ))}
      <small>Oyuna katılanların takma adları bu kâğıda yazılmaz. Yüzdeler yalnızca bu oyunda verilen cevaplardan hesaplandı.</small>
    </article>
  );
}
