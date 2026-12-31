import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { numberText, type GameState, type Live } from './game-data.ts';
import { cleanCode, showCode, showPoints } from './game-model.ts';
import { siteAddress } from './qr.tsx';
import { allowSound, ring } from './ring.ts';
import { showAverage, TeamIcon, TEAMS, winnersText } from './teams.tsx';
import { Bell, Brand, Message, Offline, Prompt, signOf, TimeBar, useAwake, useTimeLeft, useUid, useValue } from './shared.tsx';

const shortAddress = () => siteAddress().replace(/^https?:\/\//, '').replace(/\/$/, '');

/** The largest writing that fits on the slate: `--fit` goes down from 1.2 until nothing is cut off. */
const fitted = (slate: HTMLElement | null) => {
  if (!slate) return;
  const measure = () => {
    for (let fit = 120; fit >= 60; fit -= 4) {
      slate.style.setProperty('--fit', `${fit / 100}`);
      if (slate.scrollHeight <= slate.clientHeight) return;
    }
  };
  measure();
  void document.fonts.ready.then(measure);
  window.addEventListener('resize', measure);
  return () => window.removeEventListener('resize', measure);
};

/** Long texts get a smaller size so that everything stays on the screen. */
const sizeOf = (length: number, steps: [number, string][]): string => steps.find(([max]) => length <= max)?.[1] ?? steps[steps.length - 1][1];

export function Board({ code: given }: { code: string }) {
  const { uid } = useUid();
  const [code, setCode] = useState(given);
  const [open, setOpen] = useState(false);
  if (!open || code.length !== 6) {
    return (
      <main className="page narrow center">
        <Bell size="8rem" />
        <h1>Tahtayı aç</h1>
        <form
          className="card form"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.length !== 6) return;
            allowSound();
            document.documentElement.requestFullscreen?.().catch(() => undefined);
            history.replaceState(null, '', `#/tahta/${code}`);
            setOpen(true);
          }}
        >
          <label htmlFor="board-code">Öğretmenin tabletindeki kod</label>
          <input id="board-code" className="code-input" inputMode="numeric" autoComplete="off" placeholder="000 000" value={code.length > 3 ? showCode(code) : code} onChange={(e) => setCode(cleanCode(e.target.value))} />
          <button className="btn" disabled={code.length !== 6}>
            Tahtayı aç
          </button>
        </form>
      </main>
    );
  }
  return uid ? <Shown code={code} back={() => setOpen(false)} /> : <Message title="Bağlanıyor…" />;
}

function Shown({ code, back }: { code: string; back: () => void }) {
  useAwake();
  const state = useValue<GameState>(`games/${code}/state`);
  const live = useValue<Live>(`games/${code}/live`);
  const names = useValue<string[]>(`games/${code}/lobby/names`);
  const teams = useValue<number[]>(`games/${code}/lobby/teams`);
  const left = useTimeLeft(state?.phase === 'question' ? state.startedAt : undefined, state?.durationMs);
  const rung = useRef(-1);
  useEffect(() => {
    if (state?.phase !== 'question' || rung.current === state.index) return;
    rung.current = state.index;
    ring();
  }, [state?.phase, state?.index]);

  if (state === undefined) return <Message title="Bağlanıyor…" />;
  if (state === null)
    return (
      <Message title="Bu kodla açık oyun yok">
        <button className="btn" onClick={back}>
          Başka kod yaz
        </button>
      </Message>
    );

  const q = state.question;
  const number = numberText(state);
  let body;
  if (state.phase === 'lobby') body = <Lobby code={code} state={state} names={names ?? []} teams={teams ?? []} />;
  else if ((state.phase === 'question' || state.phase === 'closed') && q) {
    const longest = Math.max(...q.options.map((o) => o.length));
    // A long text goes over the whole width with the options under it; a list of short lines stays on the left.
    const breaks = q.prompt.split('\n').length - 1;
    const wide = q.prompt.length > 150 && breaks < 3;
    body = (
      <>
        <Brand right={number} />
        <div key={`${wide} ${q.prompt}`} ref={wide ? fitted : undefined} className={`card slate b-question ${wide ? 'wide-one' : ''}`}>
          <div>
            <Prompt of={q} style={{ fontSize: wide ? 'calc(2.3em * var(--fit))' : sizeOf(q.prompt.length + 30 * breaks, [[60, '3.6em'], [110, '3em'], [180, '2.5em'], [260, '2.1em'], [9999, '1.75em']]) }} />
            <p className="b-label">{q.label}</p>
          </div>
          <div className="b-tiles" style={{ fontSize: wide ? 'calc(2.05em * var(--fit))' : sizeOf(longest, [[24, '2.6em'], [40, '2.2em'], [60, '1.85em'], [9999, '1.65em']]) }}>
            {q.options.map((option, i) => (
              <div key={option} className="tile">
                <span className="letter">{signOf(q, i)}</span>
                <span>{option}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="b-foot">
          <TimeBar left={state.phase === 'closed' ? 0 : left} of={state.durationMs ?? 0} />
          {state.phase === 'closed' ? (
            <span>Süre bitti</span>
          ) : (
            <span>
              <span role="timer">{Math.ceil(left / 1000)} saniye</span> · {live?.players ?? 0} kişiden {live?.answered ?? 0} cevap
            </span>
          )}
        </div>
      </>
    );
  } else if (state.phase === 'reveal' && q) {
    const most = Math.max(1, ...(state.counts ?? []));
    body = (
      <>
        <Brand right={number} />
        <h1 style={{ fontSize: sizeOf(q.options[state.correct ?? 0].length, [[24, '3.2em'], [45, '2.3em'], [9999, '1.8em']]) }}>Doğru cevap: {q.options[state.correct ?? 0]}</h1>
        <div className="card slate b-bars">
          {q.options.map((option, i) => (
            <div key={option} className={i === state.correct ? 'right' : ''}>
              <span className="b-option" style={{ fontSize: sizeOf(Math.max(...q.options.map((o) => o.length)), [[24, '2.4em'], [45, '1.95em'], [9999, '1.6em']]) }}>{`${signOf(q, i)} ${option}`}</span>
              <span className="b-bar">
                <i style={{ width: `${((state.counts?.[i] ?? 0) / most) * 100}%` }} />
              </span>
              <span className="b-count">{state.counts?.[i] ?? 0} kişi</span>
            </div>
          ))}
        </div>
        <p className="b-explain" style={{ fontSize: sizeOf(state.explanation?.length ?? 0, [[160, '2em'], [280, '1.65em'], [9999, '1.35em']]) }}>
          {state.explanation}
        </p>
      </>
    );
  } else if ((state.phase === 'ranking' || state.phase === 'end') && state.teamRows) {
    const end = state.phase === 'end', rows = state.teamRows;
    const first = end && rows.filter((row) => row.rank === 1).length === 1 ? rows[0].team : undefined;
    const most = Math.max(1, ...rows.map((row) => row.points));
    body = (
      <>
        <Brand right={end ? state.title : rankingText(state)} />
        <div className="card slate b-teams">
          <h1 className={first === undefined ? '' : 'team-name'} style={{ color: first === undefined ? undefined : TEAMS[first].colour }}>
            {first !== undefined && <TeamIcon team={first} />}
            {end ? winnersText(rows) : 'Takımlar'}
          </h1>
          <ol>
            {rows.map((row) => (
              <li key={row.team} style={{ color: TEAMS[row.team].colour }}>
                <span>{row.rank}.</span>
                <span className="team-name">
                  <TeamIcon team={row.team} />
                  {TEAMS[row.team].name}
                </span>
                <span>
                  <i style={{ width: `${(row.points / most) * 100}%`, background: TEAMS[row.team].colour }} />
                </span>
                <span>{showAverage(row.points)}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="b-explain">{end ? `En çok puan toplayanlar: ${(state.top ?? []).map((row) => `${row.name} ${showPoints(row.total)}`).join(' · ')}` : 'Takım puanı, takımdaki herkesin puanının ortalamasıdır.'}</p>
      </>
    );
  } else if (state.phase === 'ranking' || state.phase === 'end') {
    const end = state.phase === 'end';
    body = (
      <>
        <Brand right={end ? state.title : rankingText(state)} />
        <div className="card slate b-top">
          <h1>{end ? 'Tebrikler!' : 'Tahtaya kalkanlar'}</h1>
          <ol>
            {(state.top ?? []).map((row, i) => (
              <li key={row.name} className={row.rank === 1 ? 'first' : ''} data-place={i + 1}>
                <span>{row.rank}.</span>
                <span>{row.name}</span>
                <span>{showPoints(row.total)}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="b-explain">{end ? 'Hepinizin emeğine sağlık.' : 'Puan eşitse hızlı olan önde. Herkes kendi sırasını yalnızca kendi ekranında görür.'}</p>
      </>
    );
  }
  return (
    <main className="board" data-phase={state.phase}>
      {body}
      <Offline />
    </main>
  );
}

const rankingText = (state: GameState): string => {
  const done = state.no ?? state.index + 1;
  return `${done} soru bitti, ${state.nextFun ? 'sırada eğlence molası' : `${(state.total ?? state.count) - done} soru kaldı`}`;
};

function Lobby({ code, state, names, teams }: { code: string; state: GameState; names: string[]; teams: number[] }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`${siteAddress()}#/oyna/${code}`, { margin: 1, width: 480, color: { dark: '#1C3D31', light: '#ffffff' } }).then(setQr, () => undefined);
  }, [code]);
  return (
    <>
      <Brand right={`${state.title} · ${state.total ?? state.count} soru${state.teams ? ` · ${state.teams} takım` : ''}`} />
      <div className={`card b-code ${state.teams ? 'small-qr' : ''}`}>
        <div>
          <h1>Karekodu okut ya da siteye girip kodu yaz</h1>
          <p className="b-address">{shortAddress()}</p>
          <p className="b-digits">{showCode(code)}</p>
        </div>
        {qr && <img src={qr} alt="Oyuna katılma karekodu" />}
      </div>
      {state.teams ? (
        <div key={names.join()} ref={fitted} className="b-lobby-teams" style={{ gridTemplateColumns: `repeat(${state.teams}, 1fr)` }}>
          {TEAMS.slice(0, state.teams).map((team, i) => {
            const mine = names.filter((_, n) => teams[n] === i);
            return (
              <section className="card" key={team.name} style={{ borderColor: team.colour }}>
                <h2 className="team-name" style={{ color: team.colour }}>
                  <TeamIcon team={i} /> {team.name}
                </h2>
                <p>{mine.join(', ')}</p>
                <span className="size">{mine.length} kişi</span>
              </section>
            );
          })}
        </div>
      ) : (
        <div className={`b-names ${names.length > 24 ? 'many' : ''}`}>
          {names.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      )}
      <p className="b-ready">{names.length === 0 ? 'İlk katılan sen ol!' : `${names.length} kişi hazır`}</p>
    </>
  );
}
