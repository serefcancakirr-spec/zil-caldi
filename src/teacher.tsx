import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { onValue, ref } from 'firebase/database';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Ask, goHome, useBack } from './back.tsx';
import { auth, db, signInTeacher } from './firebase.ts';
import { FUN_POOL, LEVELS, levelFor, NO_TOPIC, OWN, showCode, targetOf, withFun, type Level, type Pool, type SeedQuestion } from './game-model.ts';
import { numberText } from './game-data.ts';
import { HostGame, type HostView } from './host-game.ts';
import { addPlayed, FUN, GRADES, loadFun, loadPool, POOLS, readPlayed } from './question-pools.ts';
import { FunSetup, TeamPicks } from './fun-setup.tsx';
import { ReportButton, ReportList } from './reports.tsx';
import { ResultPaper } from './result-paper.tsx';
import { SoloQr, JoinQr } from './qr.tsx';
import { ownList, pickLesson, seedOf, type OwnAll, type Source } from './own-model.ts';
import { OwnQuestions } from './own-questions.tsx';
import { InstallApp } from './install.tsx';
import { showAverage, TeamIcon, TEAMS, winnersText } from './teams.tsx';
import { Brand, Message, Offline, Picks, TimeBar, useAwake, useTimeLeft, useValue, Prompt } from './shared.tsx';
import { AskToJoin, hasAsked, Invite, noteAsked, TeacherList, type Request } from './teachers.tsx';
import { Picture } from './picture.tsx';
import { LivePhoto, OwnPhoto } from './photo.tsx';

export function Teacher() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState('');
  useEffect(() => onAuthStateChanged(auth, (now) => setUser(now && !now.isAnonymous ? now : null)), []);
  if (user === undefined) return <Message title="Bağlanıyor…" />;
  if (user === null)
    return (
      <Message title="Öğretmen girişi" back>
        <p className="lead">Oyun açmak için Google hesabınla gir. Öğrenciler hesap açmaz.</p>
        {error && <p className="error">{error}</p>}
        <button className="btn" onClick={() => signInTeacher().then(() => setError(''), () => setError('Giriş yapılamadı. Yeniden dene.'))}>
          Google ile gir
        </button>
        <a className="btn light" href="#/nasil">
          Nasıl kullanılır?
        </a>
      </Message>
    );
  return <Allowed key={user.uid} user={user} />;
}

function Allowed({ user }: { user: User }) {
  const [allowed, setAllowed] = useState<unknown>(undefined);
  const [greet, setGreet] = useState(false);
  const [refused, setRefused] = useState(false);
  const [round, setRound] = useState(0);
  // A refused read ends the listener for good (for example right after signing in): take a fresh sign-in ticket and ask again.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = onValue(
      ref(db, `teachers/${user.uid}`),
      (snap) => {
        setRefused(false);
        setAllowed(snap.val());
        setGreet(snap.val() === true && hasAsked());
      },
      () => {
        setRefused(true);
        timer = setTimeout(() => void user.getIdToken(true).catch(() => undefined).then(() => setRound((n) => n + 1)), 2000);
      },
    );
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [user, round]);
  if (refused) return <Message title="Öğretmen listesi okunamadı">Yeniden deniyorum… Uzun sürerse sayfayı yenile.</Message>;
  if (allowed === undefined) return <Message title="Bağlanıyor…" />;
  if (allowed !== true) return <AskToJoin user={user} />;
  if (greet)
    return (
      <div className="done">
        <Message title="Onaylandın!">
          <p className="lead">Artık kendi oyununu açabilirsin. İlk kez kullanıyorsan önce kısa rehbere bak.</p>
          <a className="btn huge" href="#/nasil" onClick={() => noteAsked(false)}>
            Nasıl kullanılır?
          </a>
          <button
            className="btn light wide"
            onClick={() => {
              noteAsked(false);
              setGreet(false);
            }}
          >
            Hemen oyun kur
          </button>
        </Message>
      </div>
    );
  return <Desk uid={user.uid} />;
}

type Preset = { poolId: string; targets: string[] };

function Desk({ uid }: { uid: string }) {
  const [view, setView] = useState<HostView | null | undefined>(undefined);
  const [preset, setPreset] = useState<Preset | null>(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState<'game' | 'teachers' | 'invite' | 'reports'>('game');
  const owner = useValue<string>('owner') === uid;
  const waiting = Object.keys(useValue<Record<string, Request>>(owner ? 'requests' : null) ?? {}).length;
  const reported = Object.keys(useValue<Record<string, unknown>>(owner ? 'reports' : null) ?? {}).length;
  const back = () => setPage(page === 'invite' && owner ? 'teachers' : 'game');
  useBack(page !== 'game' && !view, () => {
    back();
    return page === 'invite' && owner;
  });
  const game = useRef<HostGame | null>(null);
  useEffect(() => {
    let gone = false;
    HostGame.resume(uid, setView).then(
      (found) => {
        if (gone) return found?.stop();
        game.current = found;
        if (!found) setView(null);
      },
      () => !gone && setView(null),
    );
    return () => {
      gone = true;
      game.current?.stop();
    };
  }, [uid]);

  if (view === undefined) return <Message title="Bağlanıyor…" />;
  if (view && game.current)
    return (
      <Running
        uid={uid}
        view={view}
        game={game.current}
        again={async (targets: string[] | null) => {
          setPreset(targets && { poolId: view.poolId, targets });
          await game.current?.finish();
        }}
      />
    );
  if (page === 'teachers') return <TeacherList uid={uid} back={back} invite={() => setPage('invite')} />;
  if (page === 'reports') return <ReportList uid={uid} back={back} />;
  if (page === 'invite') return <Invite uid={uid} owner={owner} back={back} />;
  return (
    <Setup
      owner={owner}
      waiting={waiting}
      reported={reported}
      reports={() => { setPage('reports'); scrollTo(0, 0); }}
      people={() => setPage(owner ? 'teachers' : 'invite')}
      key={preset?.poolId ?? ''}
      preset={preset}
      error={error}
      uid={uid}
      start={async (poolId, pool, lesson, seconds, fun, teams) => {
        setError('');
        try {
          const questions = fun ? withFun(lesson, await loadFun(), fun, readPlayed(FUN)) : lesson;
          game.current = await HostGame.create(uid, poolId, { title: poolId === FUN_POOL ? 'Eğlence' : `${pool.grade}. sınıf ${pool.subject}`, questions, outcomes: pool.outcomes }, seconds, teams, setView);
          addPlayed(lesson.map((q) => q.prompt), poolId === FUN_POOL ? FUN : undefined);
          addPlayed(questions.filter((q) => q.fun).map((q) => q.prompt), FUN);
        } catch {
          setError('Oyun açılamadı. İnterneti kontrol edip yeniden dene.');
        }
      }}
    />
  );
}

type Start = (poolId: string, pool: Pool, lesson: SeedQuestion[], seconds: number, fun: Level | null, teams: number) => Promise<void>;

/** A whole game of fun questions belongs to no grade or subject. */
const FUN_GAME: Pool = { grade: '', subject: '', themes: [], outcomes: {}, questions: [] };

const isOwn = (target: string) => target.endsWith(`|${OWN}`);

function Setup({ uid, owner, waiting, reported, reports, people, preset, error, start }: { uid: string; owner: boolean; waiting: number; reported: number; reports: () => void; people: () => void; preset: Preset | null; error: string; start: Start }) {
  const [kind, setKind] = useState<'lesson' | 'fun'>(preset?.poolId === FUN_POOL ? 'fun' : 'lesson');
  const lesson = preset?.poolId === FUN_POOL ? null : preset;
  const [grade, setGrade] = useState(lesson?.poolId.split('-')[0] ?? '');
  const [poolId, setPoolId] = useState(lesson?.poolId ?? '');
  const [pool, setPool] = useState<Pool | null>(null);
  const [chosen, setChosen] = useState<Set<string>>(new Set(preset?.targets.filter((t) => !isOwn(t))));
  const [source, setSource] = useState<Source>(() => (!preset?.targets.some(isOwn) ? 'ready' : preset.targets.every(isOwn) ? 'own' : 'mix'));
  /** The own topics of the last game that were difficult; empty = all own questions. */
  const [ownTopics, setOwnTopics] = useState<string[]>(preset?.targets.filter(isOwn) ?? []);
  const [writing, setWriting] = useState(false);
  const ownAll = useValue<OwnAll>(`own/${uid}`);
  const [count, setCount] = useState(10);
  const [seconds, setSeconds] = useState(30);
  const [teams, setTeams] = useState(0);
  const [fun, setFun] = useState(false);
  /** Empty until the teacher chooses another level than the usual one of the grade. */
  const [level, setLevel] = useState<Level | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!poolId) return setPool(null);
    let gone = false;
    setPool(null);
    setFailed(false);
    loadPool(poolId).then((got) => !gone && setPool(got), () => !gone && setFailed(true));
    return () => {
      gone = true;
    };
  }, [poolId]);

  const themes = useMemo(() => {
    if (!pool) return [];
    return pool.themes.map((theme) => {
      const mine = pool.questions.filter((q) => q.theme === theme);
      const targets = [...new Set(mine.map(targetOf))].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
      return { theme, targets, size: mine.length };
    });
  }, [pool]);
  const mine = ownList(ownAll, poolId).map(seedOf);
  const ownThemes = [...new Set(mine.map(targetOf))];
  const picked = ownTopics.length > 0 ? mine.filter((q) => ownTopics.includes(targetOf(q))) : mine;
  const ready = pool ? pool.questions.filter((q) => chosen.has(targetOf(q))).length : 0;
  const available = (source === 'ready' ? 0 : picked.length) + (source === 'own' ? 0 : ready);
  const told =
    source === 'own' ? (mine.length === 0 ? 'Bu derste henüz sorun yok. Önce soru yaz.' : available < count ? `${available} sorun var, oyun ${available} soruluk olur.` : `${available} sorun var, oyuna ${count} tanesi gelir.`)
    : available === 0 ? 'Önce en az bir tema seç.'
    : available < count ? `Seçtiğin yerde ${available} soru var, oyun ${available} soruluk olur.${source === 'mix' && ready === 0 ? ' Hazır soru için tema seç.' : ''}`
    : source === 'mix' ? `Oyuna ${Math.min(picked.length, count)} soru senden, ${Math.max(0, count - picked.length)} soru hazırlardan gelir.`
    : `Seçtiğin yerde ${available} soru var. Her çıktıdan sırayla soru gelir.`;
  const toggle = (targets: string[], on: boolean) =>
    setChosen((old) => {
      const next = new Set(old);
      targets.forEach((t) => (on ? next.add(t) : next.delete(t)));
      return next;
    });
  const choosePool = (id: string) => {
    setPoolId(id);
    setChosen(new Set());
    setOwnTopics([]);
  };
  if (writing) return <OwnQuestions uid={uid} all={ownAll} start={poolId} back={() => setWriting(false)} />;

  return (
    <main className="page">
      <Brand back={goHome} right="Öğretmen" />
      {waiting > 0 && (
        <section className="card line">
          <strong>{waiting} öğretmen katılmak istiyor</strong>
          <button className="btn light small-btn" aria-label="Katılma isteklerini aç" onClick={people}>
            Aç
          </button>
        </section>
      )}
      {reported > 0 && (
        <section className="card line">
          <strong>{reported} soru bildirildi</strong>
          <button className="btn light small-btn" aria-label="Bildirilen soruları aç" onClick={reports}>
            Aç
          </button>
        </section>
      )}
      <h1>Yeni oyun</h1>
      <Picks label="Ne oynatacaksın?" values={['lesson', 'fun'] as const} value={kind} show={(k) => ({ lesson: 'Ders', fun: 'Eğlence' })[k]} choose={setKind} />
      {kind === 'fun' ? <FunSetup error={error} start={(questions, seconds, teams) => start(FUN_POOL, FUN_GAME, questions, seconds, null, teams)} /> : (<>
      <Picks label="Sınıf" values={GRADES} value={grade} show={(g) => `${g}. sınıf`} choose={(g) => { setGrade(g); choosePool(''); }} />
      {grade && <Picks label="Ders" values={POOLS.filter((p) => p.grade === grade).map((p) => p.id)} value={poolId} show={(id) => POOLS.find((p) => p.id === id)!.subject} choose={choosePool} />}
      {failed && <p className="error">Sorular yüklenemedi. İnterneti kontrol edip dersi yeniden seç.</p>}
      {pool && (
        <section className="card block own-source">
          <Picks label="Sorular nereden gelsin?" values={['ready', 'own', 'mix'] as const} value={source} show={(s) => ({ ready: 'Hazır sorular', own: 'Benim sorularım', mix: 'Karışık' })[s]} choose={setSource} />
          <p className="small">
            {mine.length === 0 ? 'Bu derste henüz sorun yok.' : `Bu derste ${mine.length} sorun var.`}
            {source === 'mix' && ' Oyuna önce senin soruların girer, kalanı hazır sorulardan tamamlanır.'}
          </p>
          {source !== 'ready' && ownThemes.length > 1 && (
            <div className="block" data-testid="own-topics">
              <p className="strong">Konularım</p>
              {ownThemes.map((target) => {
                const on = ownTopics.length === 0 || ownTopics.includes(target);
                const next = (ownTopics.length === 0 ? ownThemes : ownTopics.filter((t) => ownThemes.includes(t))).filter((t) => t !== target);
                return (
                  <label className="check" key={target}>
                    <input type="checkbox" checked={on} disabled={on && next.length === 0} onChange={() => setOwnTopics(on ? next : [...next, target])} />
                    <span>{target === `${NO_TOPIC}|${OWN}` ? 'Konu yazmadıklarım' : target.split('|')[0]}</span>
                    <span className="small">{mine.filter((q) => targetOf(q) === target).length} soru</span>
                  </label>
                );
              })}
            </div>
          )}
          <button className="btn light small-btn" onClick={() => { setWriting(true); scrollTo(0, 0); }}>
            {mine.length === 0 ? 'Kendi sorunu yaz' : 'Sorularımı aç'}
          </button>
        </section>
      )}
      {pool && source !== 'own' && (
        <section className="block">
          <div className="block-head">
            <h2>{Object.keys(pool.outcomes).length > 0 ? 'Yazılıda çıkacak tema ve öğrenme çıktıları' : 'Yazılıda çıkacak konular'}</h2>
            <button className="btn light small-btn" onClick={() => toggle(themes.flatMap((t) => t.targets), chosen.size === 0)}>
              {chosen.size === 0 ? 'Hepsini seç' : 'Seçimi temizle'}
            </button>
          </div>
          {themes.map(({ theme, targets, size }) => {
            const on = targets.filter((t) => chosen.has(t)).length;
            const codes = targets.filter((t) => !t.endsWith('|'));
            return (
              <div className="card theme" key={theme}>
                <label className="check">
                  <input type="checkbox" checked={on === targets.length} ref={(el) => { if (el) el.indeterminate = on > 0 && on < targets.length; }} onChange={() => toggle(targets, on < targets.length)} />
                  <strong>{theme}</strong>
                  <span className="small">{size} soru</span>
                </label>
                {codes.length > 0 && (
                  <details>
                    <summary>Öğrenme çıktıları ({codes.filter((t) => chosen.has(t)).length} / {codes.length} seçili)</summary>
                    {codes.map((target) => {
                      const code = target.split('|')[1];
                      return (
                        <label className="check" key={target}>
                          <input type="checkbox" checked={chosen.has(target)} onChange={() => toggle([target], !chosen.has(target))} />
                          <span>
                            <strong>{code}</strong> {pool.outcomes[code]}
                          </span>
                        </label>
                      );
                    })}
                  </details>
                )}
              </div>
            );
          })}
        </section>
      )}
      {pool && (
        <>
          <Picks label="Soru sayısı" values={[5, 10, 15, 20]} value={count} show={String} choose={setCount} />
          <Picks label="Soru başına süre" values={[20, 30, 45, 60, 90]} value={seconds} show={(s) => `${s} sn`} choose={setSeconds} />
          <TeamPicks teams={teams} choose={setTeams} />
          <section className="card fun">
            <label className="check">
              <input type="checkbox" checked={fun} onChange={() => setFun(!fun)} />
              <strong>Araya eğlence sorusu koy</strong>
            </label>
            <p className="small">Her 5 ders sorusundan sonra 1 tane gelir: film, müzik, spor, oyun, ilginç bilgi. Puan vermez.</p>
            {fun && <Picks label="Eğlence seviyesi" values={[...LEVELS]} value={level ?? levelFor(grade)} show={String} choose={setLevel} />}
          </section>
          <div className="bottom">
            {error && <p className="error">{error}</p>}
            <p className="small">{told}</p>
            <button
              className="btn"
              disabled={busy || available === 0}
              onClick={async () => {
                setBusy(true);
                await start(poolId, pool, pickLesson(source, pool, [...chosen], picked, count, readPlayed()), seconds, fun ? (level ?? levelFor(grade)) : null, teams);
                setBusy(false);
              }}
            >
              Oyunu aç
            </button>
          </div>
        </>
      )}
      </>)}
      <SoloQr />
      <button className="card to-page" onClick={people}>
        {owner ? 'Öğretmenler ve davet' : 'Öğretmen davet et'}
      </button>
      <a className="card to-page" href="#/nasil">
        Nasıl kullanılır?
      </a>
      <Offline />
      <InstallApp />
      <button className="quiet" onClick={() => void signOut(auth)}>
        Çıkış yap
      </button>
    </main>
  );
}

function Running({ uid, view, game, again }: { uid: string; view: HostView; game: HostGame; again: (targets: string[] | null) => Promise<void> }) {
  useAwake();
  const { state, code, names, answered, hard, targets, outcomes } = view;
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  useBack(true, () => {
    setLeaving(true);
    return true;
  });
  const left = useTimeLeft(state.phase === 'question' ? state.startedAt : undefined, state.durationMs);
  const players = Object.entries(names);
  const last = state.index >= state.count - 1;
  const label = { lobby: 'Zili çal, başlat', question: 'Süreyi bitir', closed: 'Cevaplar sayılıyor…', reveal: last ? 'Kazananları göster' : state.fun ? 'Derse dön' : 'Sıralamayı göster', ranking: state.nextFun ? 'Eğlence molası' : 'Sonraki soru', end: '' }[state.phase];
  const press = async () => {
    setBusy(true);
    try {
      await game.next();
    } finally {
      setBusy(false);
    }
  };
  const asked = game.question(state.index);
  const funGame = view.poolId === FUN_POOL;
  const weak = targets.filter((t) => t.right / t.answered < 0.6);

  return (
    <main className="page" data-phase={state.phase}>
      <Brand back={() => setLeaving(true)} right={`Kod ${showCode(code)}`} />
      {leaving && (
        <Ask title="Oyun ekranından çıkmak istiyor musun?" stay={() => setLeaving(false)} leave={goHome}>
          Oyun açık kalır ama ilerlemez. Öğretmen girişinden dönünce kaldığın yerden sürer.
        </Ask>
      )}
      <Offline />
      {state.phase === 'lobby' && (
        <>
          <h1>{state.title}</h1>
          <div className="card">
            <p>
              Tahtada aç: <strong>{location.href.split('#')[0].replace(/^https?:\/\//, '')}#/tahta</strong>
            </p>
            <p>
              Kod: <strong className="code-big">{showCode(code)}</strong>
            </p>
            <JoinQr code={code} />
          </div>
        </>
      )}
      {state.question && state.phase !== 'lobby' && state.phase !== 'end' && (
        <>
          <p className="small strong">
            {numberText(state)} · {state.question.label}
          </p>
          <Prompt className="card prompt" of={state.question} />
          <Picture of={state.question.pic} />
          {state.question.photo && <LivePhoto key={state.index} code={code} />}
          <p className="answer">
            Doğru cevap: <strong>{view.correctText}</strong>
          </p>
          {state.phase === 'question' && (
            <>
              <TimeBar left={left} of={state.durationMs ?? 0} />
              <p className="lead">
                {Math.ceil(left / 1000)} saniye · {players.length} kişiden {answered} cevap
              </p>
            </>
          )}
          {state.explanation && <p>{state.explanation}</p>}
          {asked && (state.phase === 'reveal' || state.phase === 'ranking') && <ReportButton key={state.index} uid={uid} poolId={view.poolId} question={asked} />}
        </>
      )}
      {state.phase === 'end' && (
        <>
          <h1>Oyun bitti</h1>
          {state.teamRows && (
            <section className="card block" data-testid="team-rows">
              <h2>{winnersText(state.teamRows)}</h2>
              {state.teamRows.map((row) => (
                <div className="line" key={row.team}>
                  <span className="team-name">
                    {row.rank}. <TeamIcon team={row.team} /> {TEAMS[row.team].name}
                  </span>
                  <strong>{showAverage(row.points)}</strong>
                </div>
              ))}
            </section>
          )}
          {funGame && <FunEnd view={view} uid={uid} game={game} again={again} />}
          {!funGame && (<>
          <section className="block" data-testid="targets">
            <h2>{targets.some((t) => t.outcome) ? 'Öğrenme çıktılarına göre sınıf' : 'Konulara göre sınıf'}</h2>
            {targets.map((t) => (
              <div className="card row" key={t.target}>
                <span>
                  <strong>{t.outcome ?? t.theme}</strong> {t.outcome ? outcomes[t.outcome] || t.theme : ''}
                </span>
                <strong className={t.right / t.answered < 0.6 ? 'weak' : 'strong-row'}>
                  {t.answered} cevaptan {t.right} doğru
                </strong>
              </div>
            ))}
            {targets.length === 0 && <p>Bu oyunda cevap gelmedi.</p>}
          </section>
          {hard.length > 0 && (
            <section className="block">
              <h2>En çok yanlış yapılan sorular</h2>
              {hard.map((h) => (
                <div className="card" key={h.index}>
                  <p>{h.prompt}</p>
                  <Picture of={game.question(h.index)?.pic} />
                  {game.question(h.index)?.photo && <OwnPhoto uid={uid} place={game.question(h.index)!.photo!} />}
                  <p>
                    Doğrusu: <strong>{h.answer}</strong> · {h.answered} cevaptan {h.right} doğru
                  </p>
                  <ReportButton uid={uid} poolId={view.poolId} question={game.question(h.index)!} />
                </div>
              ))}
            </section>
          )}
          {targets.length > 0 && <ResultPaper view={view} game={game} />}
          <p className="small">Oyunu kapatınca bu sonuçlar silinir. {targets.length > 0 && 'Saklamak istersen önce PDF yap.'}</p>
          {weak.length > 0 && (
            <button className="btn light" onClick={() => void again(weak.map((t) => t.target))}>
              Zorlanılanlardan yeni oyun hazırla
            </button>
          )}
          </>)}
        </>
      )}
      {label && (
        <div className="bottom">
          <button className="btn huge" disabled={busy || state.phase === 'closed' || (state.phase === 'lobby' && players.length === 0)} onClick={() => void press()}>
            {label}
          </button>
        </div>
      )}
      {state.phase !== 'end' && (
        <section className="block">
          <h2>{players.length === 0 ? 'Henüz katılan yok' : `${players.length} kişi oyunda`}</h2>
          <div className="people">
            {players.map(([uid, name]) => (
              <Person key={uid} name={name} team={view.teamOf[uid]} remove={() => void game.kick(uid)} />
            ))}
          </div>
        </section>
      )}
      {funGame && state.phase === 'end' ? null : asking || state.phase === 'end' ? (
        <div className="card">
          {state.phase !== 'end' && <p>Oyun herkes için kapanır ve puanlar silinir.</p>}
          <div className="two">
            <button className="btn light" onClick={() => void game.finish()}>
              Oyunu kapat ve sil
            </button>
            {state.phase !== 'end' && (
              <button className="btn light" onClick={() => setAsking(false)}>
                Vazgeç
              </button>
            )}
          </div>
        </div>
      ) : (
        <button className="quiet" onClick={() => setAsking(true)}>
          Oyunu kapat
        </button>
      )}
    </main>
  );
}

/** The end of a whole game of fun questions: no repeating, no paper. */
function FunEnd({ uid, view, game, again }: { uid: string; view: HostView; game: HostGame; again: (targets: string[] | null) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const go = (targets: string[] | null) => {
    setBusy(true);
    void again(targets).finally(() => setBusy(false));
  };
  const top = view.hard[0];
  return (
    <>
      <section className="card block" data-testid="targets">
        <h2>Konulara göre sınıf</h2>
        {[...view.targets].reverse().map((t) => (
          <div className="line" key={t.target}>
            <strong>{t.theme}</strong>
            <span>
              {t.answered} cevaptan {t.right} doğru
            </span>
          </div>
        ))}
        {view.targets.length === 0 && <p>Bu oyunda cevap gelmedi.</p>}
      </section>
      {top && (
        <section className="block">
          <h2>Sınıfı en çok şaşırtan soru</h2>
          <div className="card">
            <p>{top.prompt}</p>
            <p>
              Doğrusu: <strong>{top.answer}</strong> · {top.answered} cevaptan {top.right} doğru
            </p>
            <ReportButton uid={uid} poolId={view.poolId} question={game.question(top.index)!} />
          </div>
        </section>
      )}
      <button className="btn huge" disabled={busy} onClick={() => go([])}>
        Bir eğlence oyunu daha
      </button>
      <button className="btn light" disabled={busy} onClick={() => go(null)}>
        Derse dön
      </button>
      <p className="small">İki düğme de bu oyunu kapatır, sonuçlar silinir.</p>
    </>
  );
}

function Person({ name, team, remove }: { name: string; team?: number; remove: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? (
    <span className="person">
      <button className="out" onClick={remove}>
        {name} çıksın
      </button>
      <button onClick={() => setSure(false)}>Vazgeç</button>
    </span>
  ) : (
    <span className="person">
      <button aria-label={`${name}, oyundan çıkar`} onClick={() => setSure(true)}>
        {team !== undefined && <TeamIcon team={team} />} {name} <b aria-hidden="true">×</b>
      </button>
    </span>
  );
}
