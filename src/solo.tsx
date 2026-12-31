// Practising alone (#/calis): no account, no name, no Firebase. Mistakes are kept only on this device.
import { useEffect, useRef, useState } from 'react';
import { Ask, goHome, useBack } from './back.tsx';
import { mix, pickQuestions, prepare, targetOf, type PlayQuestion, type Pool, type SeedQuestion } from './game-model.ts';
import { lastGame } from './last-game.ts';
import { Bell, Brand, Message, Picks, Prompt, signOf, TimeBar } from './look.tsx';
import { addPlayed, GRADES, loadPool, POOLS, readPlayed, SOLO } from './question-pools.ts';
import { afterAnswer, mistakeGroups, parseMistakes, repeatRound, ROUND, stillAsked, type Mistake } from './solo-model.ts';
import { Picture } from './picture.tsx';

const KEY = 'zil-caldi:mistakes:v1';
const ALL = 'Hepsi';
const readMistakes = (): Mistake[] => {
  try {
    return parseMistakes(localStorage.getItem(KEY));
  } catch {
    return [];
  }
};
/** false when the browser does not let the page save. */
const saveMistakes = (list: Mistake[]): boolean => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
};
const poolName = (id: string): string => {
  const row = POOLS.find((p) => p.id === id);
  return row ? `${row.grade}. sınıf ${row.subject}` : '';
};

type Round = { poolId: string; pool: Pool; theme: string; /** Only this learning outcome (from the end of a game). */ target?: string; seeds: SeedQuestion[]; repeat: boolean };
type Ended = Round & { rights: boolean[] };

export function Solo({ given }: { given?: { poolId: string; target: string } }) {
  const [coming, setComing] = useState(given !== undefined);
  const [round, setRound] = useState<Round | null>(null);
  const [ended, setEnded] = useState<Ended | null>(null);
  const [showMistakes, setShowMistakes] = useState(false);
  const [mistakes, setMistakes] = useState(readMistakes);
  const [choice, setChoice] = useState(() => (POOLS.some((p) => p.id === given?.poolId) ? { grade: given!.poolId.split('-')[0], poolId: given!.poolId, theme: ALL } : { grade: '', poolId: '', theme: ALL }));
  const [failed, setFailed] = useState(false);
  const [saves, setSaves] = useState(true);
  const [asking, setAsking] = useState(false);

  const screen = round ? 'round' : ended ? 'ended' : showMistakes ? 'mistakes' : 'choose';
  useEffect(() => {
    scrollTo(0, 0);
  }, [screen]);

  const begin = (next: Round) => {
    setEnded(null);
    setRound(next);
  };
  const fresh = (poolId: string, pool: Pool, theme: string, target?: string) => {
    const targets = target ? [target] : [...new Set(pool.questions.filter((q) => theme === ALL || q.theme === theme).map(targetOf))];
    const seeds = pickQuestions(pool, targets, ROUND, readPlayed(SOLO));
    begin({ poolId, pool, theme, ...(target ? { target } : {}), seeds, repeat: false });
  };
  // From the end of a game: the questions of one learning outcome start at once.
  useEffect(() => {
    if (!given || !POOLS.some((p) => p.id === given.poolId)) return setComing(false);
    let gone = false;
    loadPool(given.poolId).then(
      (pool) => {
        if (gone) return;
        if (pool.questions.some((q) => targetOf(q) === given.target)) fresh(given.poolId, pool, given.target.split('|')[0], given.target);
        setComing(false);
      },
      () => !gone && setComing(false), // the page to choose from says what is wrong
    );
    return () => {
      gone = true;
    };
  }, []);
  const repeat = async (poolId: string) => {
    setFailed(false);
    try {
      const pool = await loadPool(poolId);
      const list = stillAsked(mistakes, poolId, pool);
      if (list.length !== mistakes.length) {
        setMistakes(list);
        saveMistakes(list);
      }
      const seeds = repeatRound(list, poolId, pool);
      if (seeds.length > 0) begin({ poolId, pool, theme: ALL, seeds, repeat: true });
    } catch {
      setFailed(true);
    }
  };
  const home = () => {
    setRound(null);
    setEnded(null);
    setShowMistakes(false);
    setAsking(false);
  };
  useBack(screen !== 'choose', () => {
    if (round) setAsking(true);
    else home();
    return round !== null;
  });

  if (coming) return <main className="page narrow center">Yükleniyor…</main>;
  if (round)
    return (
      <>
      <Practice
        round={round}
        back={() => setAsking(true)}
        saves={saves}
        answered={(seed, right) => {
          const list = afterAnswer(mistakes, round.poolId, seed, right);
          setMistakes(list);
          setSaves(saveMistakes(list));
          addPlayed([seed.prompt], SOLO);
        }}
        finish={(rights) => {
          setRound(null);
          setEnded({ ...round, rights });
        }}
      />
      {asking && (
        <Ask title="Çalışmadan çıkmak istiyor musun?" stay={() => setAsking(false)} leave={home}>
          Bu turun geri kalanı silinir. Yanlış yaptığın sorular Yanlışlarım bölümünde kalır.
        </Ask>
      )}
      </>
    );
  if (ended)
    return (
      <End
        ended={ended}
        waiting={mistakes.length}
        retry={(seeds) => begin({ ...ended, seeds: mix(seeds), repeat: true })}
        more={() => fresh(ended.poolId, ended.pool, ended.theme, ended.target)}
        back={home}
      />
    );
  if (showMistakes)
    return (
      <main className="page narrow">
        <Brand back={home} />
        <h1>Yanlışlarım</h1>
        <p className="lead">{mistakes.length > 0 ? 'Doğru çözdüğün soru buradan çıkar.' : 'Tekrar bekleyen sorun yok.'}</p>
        {failed && <p className="error" role="alert">Sorular yüklenemedi. İnterneti kontrol edip yeniden dene.</p>}
        {mistakeGroups(mistakes).filter((g) => poolName(g.pool)).map((g) => (
          <section className="card block" key={g.pool}>
            <h2>{poolName(g.pool)}</h2>
            <p>{g.themes.join(', ')}</p>
            <div className="line">
              <span>{g.count} soru</span>
              <button className="btn small-btn" aria-label={`${poolName(g.pool)} yanlışlarını tekrar et`} onClick={() => void repeat(g.pool)}>
                Tekrar et
              </button>
            </div>
          </section>
        ))}
        <p className="small">Kayıtların yalnızca bu cihazda durur. Tarayıcı verilerini silersen onlar da silinir.</p>
      </main>
    );
  return <Choose choice={choice} setChoice={setChoice} waiting={mistakes.length} open={() => setShowMistakes(true)} start={fresh} />;
}

type Choice = { grade: string; poolId: string; theme: string };
function Choose({ choice, setChoice, waiting, open, start }: { choice: Choice; setChoice: (c: Choice) => void; waiting: number; open: () => void; start: (poolId: string, pool: Pool, theme: string) => void }) {
  const { grade, poolId, theme } = choice;
  const [pool, setPool] = useState<Pool | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setPool(null);
    setFailed(false);
    if (!poolId) return;
    let gone = false;
    loadPool(poolId).then((got) => !gone && setPool(got), () => !gone && setFailed(true));
    return () => {
      gone = true;
    };
  }, [poolId]);
  const subjects = POOLS.filter((p) => p.grade === grade);
  return (
    <main className="page narrow">
      <Brand back={goHome} />
      <h1>Tek başına çalış</h1>
      {waiting > 0 && (
        <section className="card block">
          <h2>Yanlışlarım</h2>
          <div className="line">
            <span>Tekrar bekleyen {waiting} sorun var.</span>
            <button className="btn small-btn" aria-label="Yanlışlarımı aç" onClick={open}>
              Aç
            </button>
          </div>
        </section>
      )}
      <section className="card block">
        <Picks label="Sınıf" values={GRADES} value={grade} show={String} choose={(g) => setChoice({ grade: g, poolId: '', theme: ALL })} />
        {grade && (
          <Picks
            label="Ders"
            values={subjects.filter((p) => !poolId || p.id === poolId).map((p) => p.id)}
            value={poolId}
            show={(id) => subjects.find((p) => p.id === id)!.subject}
            choose={(id) => setChoice({ grade, poolId: id, theme: ALL })}
          />
        )}
        {poolId && (
          <button className="quiet" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={() => setChoice({ grade, poolId: '', theme: ALL })}>
            Dersi değiştir
          </button>
        )}
        {failed && <p className="error" role="alert">Sorular yüklenemedi. İnterneti kontrol edip dersi yeniden seç.</p>}
        {pool && <Picks label="Konu" values={[ALL, ...pool.themes]} value={theme} show={String} choose={(t) => setChoice({ grade, poolId, theme: t })} />}
      </section>
      <div className="bottom">
        <button className="btn huge" disabled={!pool} onClick={() => pool && start(poolId, pool, theme)}>
          {pool ? `${Math.min(ROUND, pool.questions.filter((q) => theme === ALL || q.theme === theme).length)} soruya başla` : !grade ? 'Önce sınıfını seç' : !poolId ? 'Dersini seç' : failed ? 'Sorular yüklenemedi' : 'Yükleniyor…'}
        </button>
      </div>
    </main>
  );
}

function Practice({ round, back, saves, answered, finish }: { round: Round; back: () => void; saves: boolean; answered: (seed: SeedQuestion, right: boolean) => void; finish: (rights: boolean[]) => void }) {
  const [questions] = useState<PlayQuestion[]>(() => round.seeds.map((seed) => prepare(seed, round.poolId)));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [rights, setRights] = useState<boolean[]>([]);
  const told = useRef<HTMLElement>(null);
  const q = questions[index];
  const right = chosen === q.correct;
  const last = index === questions.length - 1;
  useEffect(() => {
    if (chosen === null) scrollTo(0, 0);
    else told.current?.scrollIntoView({ block: 'end' });
  }, [index, chosen]);

  return (
    <main className="page narrow play solo">
      <Brand back={back} right={`Soru ${index + 1} / ${questions.length}`} />
      <TimeBar left={index + 1} of={questions.length} />
      <Prompt className="prompt" of={q} />
      <Picture of={q.pic} />
      <div className="choices">
        {q.options.map((option, i) => {
          const mark = chosen === null ? '' : i === q.correct ? 'right-one' : i === chosen ? 'wrong-one' : 'other';
          return (
            <button
              key={`${index}-${i}`}
              className={`tile ${mark}`}
              disabled={chosen !== null}
              onClick={() => {
                setChosen(i);
                setRights([...rights, i === q.correct]);
                answered(round.seeds[index], i === q.correct);
              }}
            >
              <span className="letter">{mark === 'right-one' ? '✓' : mark === 'wrong-one' ? '✕' : signOf(q, i)}</span>
              <span>
                {option}
                {mark === 'right-one' && <small>{right ? 'Senin cevabın, doğru' : 'Doğru cevap'}</small>}
                {mark === 'wrong-one' && <small>Senin cevabın</small>}
              </span>
            </button>
          );
        })}
      </div>
      {chosen === null ? (
        <p className="play-note">Acele yok, düşün ve seç.</p>
      ) : (
        <>
          <section className="card told" role="status" ref={told}>
            <h2>{right ? 'Doğru ✓' : 'Bu sefer olmadı'}</h2>
            <p>{q.explanation}</p>
            {!right && <p className="small added">{saves ? 'Yanlışlarım bölümünde duruyor.' : 'Tarayıcın kayda izin vermiyor: bu yanlış yalnızca sayfa açıkken durur.'}</p>}
          </section>
          <div className="bottom">
            <button
              className="btn huge"
              onClick={() => {
                if (last) return finish(rights);
                setChosen(null);
                setIndex(index + 1);
              }}
            >
              {last ? 'Sonucumu göster' : 'Sıradaki soru'}
            </button>
          </div>
        </>
      )}
    </main>
  );
}

function End({ ended, waiting, retry, more, back }: { ended: Ended; waiting: number; retry: (seeds: SeedQuestion[]) => void; more: () => void; back: () => void }) {
  const { pool, seeds, rights, repeat, theme, target } = ended;
  const outcome = target?.split('|')[1];
  const game = target ? lastGame() : null;
  const toGame = game && (
    <a className="quiet" href={`#/oyna/${game.code}`}>
      Oyun sonucuma dön
    </a>
  );
  const done = seeds.slice(0, rights.length);
  const right = rights.filter(Boolean).length;
  const wrong = done.filter((_, i) => !rights[i]);
  const rows = [...new Set(wrong.map(targetOf))].map((target) => {
    const mine = done.map((q, i) => ({ q, ok: rights[i] })).filter(({ q }) => targetOf(q) === target);
    return { target, theme: mine[0].q.theme, outcome: mine[0].q.outcome, right: mine.filter((m) => m.ok).length, of: mine.length };
  }).sort((a, b) => a.right / a.of - b.right / b.of || b.of - a.of).slice(0, 3);
  if (repeat && wrong.length === 0)
    return (
      <div className="done">
        <Message title="Hepsini çözdün!">
          <p className="lead">
            {right === 1 ? 'Yanlış yaptığın soruyu' : `Yanlış yaptığın ${right} sorunun hepsini`} bu kez doğru çözdün. {waiting === 0 ? 'Tekrar bekleyen sorun kalmadı.' : `Tekrar bekleyen ${waiting} sorun daha var.`}
          </p>
          <button className="btn huge" onClick={more}>
            Yeni sorular
          </button>
          {toGame}
          <button className="quiet" onClick={back}>
            Konu seçimine dön
          </button>
        </Message>
      </div>
    );
  return (
    <main className="page narrow center">
      <Bell size="7rem" />
      <h1>
        {done.length} soruda {right} doğru
      </h1>
      <p className="lead">
        {pool.grade}. sınıf {pool.subject}
        {repeat ? ' · Yanlışlarım' : outcome ? ` · ${outcome}` : theme !== ALL ? ` · ${theme}` : ''}
      </p>
      {rows.length > 0 && (
        <section className="card block wide">
          <h2 style={{ textAlign: 'left' }}>Tekrar etmen iyi olur</h2>
          {rows.map((r) => (
            <div className="line" key={r.target}>
              <span className="small">
                <strong>{r.outcome ?? r.theme}</strong>
                {r.outcome && <br />}
                {r.outcome && (pool.outcomes[r.outcome] || r.theme)}
              </span>
              <strong className="weak" aria-label={`${r.of} soruda ${r.right} doğru`}>
                {r.right} / {r.of}
              </strong>
            </div>
          ))}
        </section>
      )}
      {wrong.length > 0 && (
        <button className="btn huge" onClick={() => retry(wrong)}>
          {wrong.length === 1 ? 'Yanlışımı şimdi çöz' : `${wrong.length} yanlışımı şimdi çöz`}
        </button>
      )}
      <button className={wrong.length > 0 ? 'btn light wide' : 'btn huge'} onClick={more}>
        Yeni sorular
      </button>
      {toGame}
      <button className="quiet" onClick={back}>
        Konu seçimine dön
      </button>
    </main>
  );
}
