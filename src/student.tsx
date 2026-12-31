import { get, ref, serverTimestamp, set } from 'firebase/database';
import { useEffect, useState } from 'react';
import { Ask, Back, goHome, useBack } from './back.tsx';
import { db } from './firebase.ts';
import { numberText, type GameState, type OwnTarget, type Result } from './game-data.ts';
import { FUN_POOL, cleanCode, cleanName, MAX_NAME, MIN_NAME, showCode, showPoints, type Answer } from './game-model.ts';
import { InstallApp } from './install.tsx';
import { keepGame, lastGame, practiceLink } from './last-game.ts';
import { showAverage, TeamIcon, TEAMS, TeamTag } from './teams.tsx';
import { Bell, Brand, Message, Offline, Prompt, signOf, TimeBar, useTimeLeft, useUid, useValue } from './shared.tsx';
import { Picture } from './picture.tsx';
import { LivePhoto } from './photo.tsx';

export function Student({ code }: { code: string }) {
  const { uid, failed } = useUid();
  if (failed) return <Message title="Bağlanamadık">İnternetini kontrol edip sayfayı yenile.</Message>;
  if (code.length !== 6) return <Join uid={uid} />;
  return uid ? <InGame key={code} code={code} uid={uid} /> : <Message title="Bağlanıyor…" />;
}

function Join({ uid, code: given = '' }: { uid: string | null; code?: string }) {
  const [code, setCode] = useState(given);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const join = async () => {
    const wanted = cleanName(name);
    if (code.length !== 6) return setError('Oyun kodu 6 rakamdır. Tahtadan bakabilirsin.');
    if (wanted.length < MIN_NAME) return setError('Takma adın en az 2 harf olsun.');
    if (!uid) return setError('Bağlantı kuruluyor, bir saniye sonra yeniden dene.');
    setBusy(true);
    setError('');
    try {
      const phase = (await get(ref(db, `games/${code}/state`))).val()?.phase;
      if (!phase) return setError('Bu kodla açık bir oyun yok. Kodu kontrol et.');
      if (phase === 'end') return setError('Bu oyun bitti.');
      const mine = await get(ref(db, `games/${code}/players/${uid}`));
      if (!mine.exists()) await set(ref(db, `games/${code}/players/${uid}`), { name: wanted, at: serverTimestamp() });
      location.hash = `#/oyna/${code}`;
    } catch {
      setError('Oyuna katılamadın. Öğretmenine sor ya da yeniden dene.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page narrow center">
      <Bell size="6rem" />
      <h1 className="big-name">Zil Çaldı</h1>
      <form
        className="card form"
        onSubmit={(event) => {
          event.preventDefault();
          void join();
        }}
      >
        <label htmlFor="code">Oyun kodu</label>
        <input id="code" className="code-input" inputMode="numeric" autoComplete="off" placeholder="000 000" value={code.length > 3 ? showCode(code) : code} onChange={(e) => setCode(cleanCode(e.target.value))} />
        <label htmlFor="name">Takma adın</label>
        <input id="name" autoComplete="off" maxLength={MAX_NAME} value={name} onChange={(e) => setName(e.target.value)} />
        <p className="small">Gerçek adını ve soyadını yazma.</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn" disabled={busy}>
          Katıl
        </button>
      </form>
      <Offline />
      <p className="strong">Canlı oyun yok mu?</p>
      <a className="btn light wide" href="#/calis">
        Tek başına çalış
      </a>
      <a className="quiet" href="#/ogretmen">
        Öğretmen girişi
      </a>
      <InstallApp />
    </main>
  );
}

function InGame({ code, uid }: { code: string; uid: string }) {
  const state = useValue<GameState>(`games/${code}/state`);
  const player = useValue<{ name: string }>(`games/${code}/players/${uid}`);
  const result = useValue<Result>(`games/${code}/results/${uid}`);
  const lobby = useValue<{ names?: string[]; teams?: number[] }>(state?.phase === 'lobby' && state.teams ? `games/${code}/lobby` : null);
  const [wasIn, setWasIn] = useState(false);
  useEffect(() => {
    if (player) setWasIn(true);
  }, [player]);

  // After the end the own result stays readable, also when the teacher closes the game.
  useEffect(() => {
    if (result?.targets) keepGame(code, result);
  }, [code, result]);
  const kept = lastGame()?.code === code ? lastGame()?.result : undefined;

  const [asking, setAsking] = useState(false);
  const playing = !!state && !!player && state.phase !== 'end';
  useBack(playing, () => {
    setAsking(true);
    return true;
  });
  const back = () => (playing ? setAsking(true) : goHome());
  const ask = asking && playing && (
    <Ask title="Oyundan çıkmak istiyor musun?" stay={() => setAsking(false)} leave={goHome}>
      Puanın silinmez. Oyun bitmeden aynı kodla geri dönebilirsin.
    </Ask>
  );

  const again = (
    <span className="next-steps">
      <a className="btn" href="#/">
        Başka oyuna katıl
      </a>
      <a className="btn light" href="#/calis">
        Tek başına çalış
      </a>
    </span>
  );
  if (state === undefined || player === undefined) return <Message title="Bağlanıyor…" />;
  if (state === null && kept)
    return (
      <Message title="Oyun kapandı">
        {kept.team !== undefined && <TeamTag team={kept.team} />}
        <Score result={kept} end />
        <Targets result={kept} />
        {again}
      </Message>
    );
  if (state === null) return wasIn ? <Message title="Oyun kapandı">{again}</Message> : <Message title="Bu kodla açık oyun yok">{again}</Message>;
  if (player === null) return wasIn ? <Message title="Oyundan çıkarıldın">Öğretmenine sorabilirsin.</Message> : <Join uid={uid} code={code} />;

  const name = result?.name ?? player.name;
  if (state.phase === 'question' && state.question) return <><Question key={state.index} back={back} code={code} uid={uid} state={state} name={name} total={result?.total ?? 0} />{ask}</>;
  const last = result?.last?.index === state.index ? result.last : undefined;
  if (state.phase === 'end') {
    return (
      <main className="page narrow center">
        <Back float onClick={back} />
        <Bell size="8rem" />
        <h1>{result?.teamRank === 1 ? 'Takımın kazandı!' : result?.rank && result.rank <= 3 ? `Harika, ${result.rank}. oldun!` : 'Oyun bitti!'}</h1>
        <p className="lead">Emeğine sağlık, {name}.</p>
        {result?.team !== undefined && <TeamTag team={result.team} />}
        <Score result={result} end />
        <Targets result={result} />
        {again}
        <Offline />
      </main>
    );
  }
  if ((state.phase === 'reveal' || state.phase === 'ranking') && last) {
    const right = state.question && state.correct !== undefined ? state.question.options[state.correct] : '';
    return (
      <div data-testid="feedback">
        <main className="page narrow center">
          <Back float onClick={back} />
          {ask}
          <Bell size="6rem" />
          <section className="card slate verdict">
          <h1>{last.right ? 'Doğru ✓' : last.answered ? 'Bu sefer olmadı' : 'Süre yetmedi'}</h1>
          <p className="gain">{last.right ? (state.fun ? 'Bu soru eğlence içindi, puan yok.' : `+${showPoints(last.points)} puan`) : `Doğrusu: ${right}`}</p>
          {state.explanation && <p className="lead">{state.explanation}</p>}
          </section>
          <Score result={result} />
          {result?.team !== undefined && <TeamTag team={result.team} />}
          {result?.teamRank && <p>Takımın {result.teamRank}. sırada · {showAverage(result.teamPoints ?? 0)} puan</p>}
          <Offline />
        </main>
      </div>
    );
  }
  return (
    <main className="page narrow center" data-testid="waiting">
      <Back float onClick={back} />
      {ask}
      <Bell size="8rem" />
      <h1>{state.phase === 'lobby' ? `Hoş geldin, ${name}!` : state.phase === 'closed' ? 'Süre bitti' : `Merhaba, ${name}!`}</h1>
      {result?.team !== undefined && (
        <section className="card block wide own-team" style={{ borderColor: TEAMS[result.team].colour }}>
          <p>Takımın</p>
          <TeamIcon team={result.team} size="64px" />
          <h2 style={{ color: TEAMS[result.team].colour }}>{TEAMS[result.team].name}</h2>
          {state.phase === 'lobby' && <Mates names={lobby?.names} teams={lobby?.teams} team={result.team} me={name} />}
        </section>
      )}
      <p className="lead">{state.phase === 'lobby' ? 'Adın tahtada görünüyor. Zil çalınca başlıyoruz.' : state.phase === 'closed' ? 'Cevaplar sayılıyor…' : 'Sıradaki soruyla oyundasın.'}</p>
      <Offline />
    </main>
  );
}

const Mates = ({ names = [], teams = [], team, me }: { names?: string[]; teams?: number[]; team: number; me: string }) => {
  const mates = names.filter((name, i) => teams[i] === team && name !== me);
  return <p>{mates.length > 0 ? `Takım arkadaşların: ${mates.join(', ')}` : 'Takım arkadaşların birazdan gelir.'}</p>;
};

const Score = ({ result, end }: { result: Result | null | undefined; end?: boolean }) =>
  result?.rank ? (
    <div className="score">
      {end && result.teamRank && (
        <div>
          Takımın
          <strong>
            {result.teamRank} / {result.teamsOf}
          </strong>
        </div>
      )}
      <div>
        Sıran
        <strong>
          {result.rank} / {result.of}
        </strong>
      </div>
      <div>
        Toplam
        <strong>{showPoints(result.total ?? 0)}</strong>
      </div>
    </div>
  ) : null;

const FIRST = 4;
/** The student's own result per learning outcome, the weakest first, each with a way to practise it alone. */
function Targets({ result }: { result: Result | null | undefined }) {
  const [all, setAll] = useState(false);
  const targets: OwnTarget[] = result?.targets ?? [];
  if (!result?.poolId || targets.length === 0) return null;
  const coded = targets.some((t) => t.text);
  return (
    <section className="card block wide own-targets" data-testid="own-targets">
      <h2>{coded ? 'Öğrenme çıktılarına göre sonucun' : 'Konulara göre sonucun'}</h2>
      {(all ? targets : targets.slice(0, FIRST)).map((t) => (
        <div className="own-target" key={t.target}>
          <p>
            <strong>{t.name}</strong> {t.text}
          </p>
          <p>
            <strong className={t.right / t.of < 0.6 ? 'weak' : 'strong-row'}>
              Sen: {t.of} soruda {t.right} doğru
            </strong>
            <br />
            <span className="small">
              Sınıf: {t.classAnswered} cevaptan {t.classRight} doğru
            </span>
          </p>
          {!t.own && result.poolId !== FUN_POOL && (
            <a className={`btn small-btn ${t.right < t.of ? '' : 'light'}`} href={practiceLink(result.poolId!, t.target)} aria-label={`${t.text ? 'Bu çıktıyı çalış' : 'Bu konuyu çalış'}: ${t.name}`}>
              {t.text ? 'Bu çıktıyı çalış' : 'Bu konuyu çalış'}
            </a>
          )}
        </div>
      ))}
      {!all && targets.length > FIRST && (
        <button className="quiet" onClick={() => setAll(true)}>
          Hepsini göster ({targets.length})
        </button>
      )}
    </section>
  );
}

function Question({ back, code, uid, state, name, total }: { back: () => void; code: string; uid: string; state: GameState; name: string; total: number }) {
  const path = `games/${code}/answers/${state.index}/${uid}`;
  const answer = useValue<Answer>(path);
  const [error, setError] = useState('');
  const left = useTimeLeft(state.startedAt, state.durationMs);
  const question = state.question!;

  const choose = (choice: number) => {
    setError('');
    set(ref(db, path), { choice, at: serverTimestamp() }).catch(() => setError('Cevabın ulaşmadı. Süre bitmediyse yeniden dokun.'));
  };

  return (
    <main className="page narrow play">
      <Brand back={back} right={state.fun ? 'Eğlence' : numberText(state)} />
      <Prompt className="prompt" of={question} />
      <Picture of={question.pic} />
      {question.photo && <LivePhoto key={state.index} code={code} />}
      <TimeBar left={left} of={state.durationMs ?? 0} />
      <div className="choices">
        {question.options.map((option, i) => (
          <button key={option} className={`tile ${answer ? (answer.choice === i ? 'chosen' : 'faded') : ''}`} disabled={answer !== null || left === 0} aria-pressed={answer?.choice === i} onClick={() => choose(i)}>
            <span className="letter">{signOf(question, i)}</span>
            <span>{option}</span>
          </button>
        ))}
      </div>
      <p className="play-note" role="status">
        {error || (answer ? 'Cevabın alındı. Süre bitince doğrusunu göreceksin.' : left === 0 ? 'Süre bitti.' : state.fun ? numberText(state) : '')}
      </p>
      <footer className="play-foot">
        <span>{name}</span>
        <span>{showPoints(total)} puan</span>
      </footer>
      <Offline />
    </main>
  );
}
