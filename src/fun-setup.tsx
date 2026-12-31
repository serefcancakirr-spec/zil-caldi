// "Eğlence": a whole game of fun questions, with points. Only in the teacher's games, not in "Tek başına çalış".
import { useEffect, useState } from 'react';
import { MIXED, pickFun, type FunQuestion, type Level, LEVELS, type SeedQuestion } from './game-model.ts';
import { FUN, loadFun, readPlayed } from './question-pools.ts';
import { Picks } from './shared.tsx';

/** What the teacher chose last, so that "Bir eğlence oyunu daha" starts from there. Until the page is refreshed. */
let last: { off: string[]; level: Level | typeof MIXED; count: number; seconds: number; teams: number } = { off: [], level: MIXED, count: 10, seconds: 20, teams: 0 };

export function FunSetup({ error, start }: { error: string; start: (questions: SeedQuestion[], seconds: number, teams: number) => Promise<void> }) {
  const [all, setAll] = useState<FunQuestion[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chosen, setChosen] = useState(last);
  const choose = (change: Partial<typeof last>) => setChosen((last = { ...chosen, ...change }));
  useEffect(() => void loadFun().then(setAll, () => setFailed(true)), []);
  const topics = [...new Set(all.map((q) => q.theme))];
  const on = topics.filter((t) => !chosen.off.includes(t));
  const { level, count, seconds, teams } = chosen;
  const available = all.filter((q) => on.includes(q.theme) && (level === MIXED || q.level === level)).length;
  if (failed) return <p className="error">Sorular yüklenemedi. İnterneti kontrol edip sayfayı yenile.</p>;
  if (all.length === 0) return <p>Yükleniyor…</p>;
  return (
    <>
      <section className="block" role="group" aria-label="Konular">
        <h2>Konular</h2>
        <div className="picks">
          {topics.map((t) => (
            <button key={t} aria-pressed={on.includes(t)} onClick={() => choose({ off: on.includes(t) ? [...chosen.off, t] : chosen.off.filter((x) => x !== t) })}>
              {t}
            </button>
          ))}
        </div>
      </section>
      <div className="block">
        <Picks label="Seviye" values={[...LEVELS, MIXED] as const} value={level} show={String} choose={(x) => choose({ level: x })} />
        {level === MIXED && <p className="small">Karışıkta sorular kolaydan zora gider.</p>}
      </div>
      <Picks label="Soru sayısı" values={[5, 10, 15, 20]} value={count} show={String} choose={(x) => choose({ count: x })} />
      <Picks label="Soru başına süre" values={[20, 30, 45, 60]} value={seconds} show={(s) => `${s} sn`} choose={(x) => choose({ seconds: x })} />
      <TeamPicks teams={teams} choose={(x) => choose({ teams: x })} />
      <div className="bottom">
        {error && <p className="error">{error}</p>}
        <p className="small">
          {available === 0 ? 'Önce en az bir konu seç.' : available < count ? `Seçtiğin yerde ${available} soru var, oyun ${available} soruluk olur.` : `Seçtiğin yerde ${available} soru var. Önce hiç oynatmadıkların gelir.`}
        </p>
        <button
          className="btn"
          disabled={busy || available === 0}
          onClick={async () => {
            setBusy(true);
            await start(pickFun(all, on, level, count, readPlayed(FUN)), seconds, teams);
            setBusy(false);
          }}
        >
          Oyunu aç
        </button>
      </div>
    </>
  );
}

export const TeamPicks = ({ teams, choose }: { teams: number; choose: (n: number) => void }) => (
  <section className="card team-setup">
    <Picks label="Takım yarışı" values={[0, 2, 3, 4]} value={teams} show={(n) => (n ? `${n} takım` : 'Kapalı')} choose={choose} />
    <p className="small">Uygulama katılanları takımlara eşit dağıtır. Takım puanı, üyelerin puan ortalamasıdır.</p>
  </section>
);
