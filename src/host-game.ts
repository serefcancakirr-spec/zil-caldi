// The teacher's tablet runs the game: it opens it, times it, gives the points and deletes it.
// After a refresh `resume` picks the same game up again from the database.
import { get, onValue, ref, remove, serverTimestamp, set, update, type Unsubscribe } from 'firebase/database';
import { db, serverNow } from './firebase.ts';
import type { GameState, OwnTarget, Result } from './game-data.ts';
import { byTarget, cleanName, CLOSE_AFTER_MS, gradeAnswers, hardest, labelOf, newCode, nextTeam, OWN, ownTargets, placeOf, prepare, standings, teamStandings, uniqueName, type Answer, type Graded, type Hard, type PlayQuestion, type QuestionSet, type TargetRow } from './game-model.ts';

export type HostView = { code: string; state: GameState; names: Record<string, string>; teamOf: Record<string, number>; answered: number; hard: Hard[]; targets: TargetRow[]; outcomes: Record<string, string>; poolId: string; correctText: string };

export class HostGame {
  private stops: Unsubscribe[] = [];
  private stopAnswers: Unsubscribe | null = null;
  private listeningTo = -1;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private state: GameState | null = null;
  private answers: Record<string, Answer> = {};
  private readonly photos = new Map<string, Promise<string | null>>();
  private closing = false;
  private stopped = false;

  private constructor(
    readonly code: string,
    readonly uid: string,
    private readonly questions: PlayQuestion[],
    private names: Record<string, string>,
    private rounds: Array<Record<string, Graded> | undefined>,
    private readonly outcomes: Record<string, string>,
    private readonly poolId: string,
    /** Team race: how many teams (0 = none) and who is in which. */
    private readonly teamCount: number,
    private readonly teamOf: Record<string, number>,
    private readonly show: (view: HostView | null) => void,
  ) {}

  static async create(uid: string, poolId: string, questionSet: QuestionSet, seconds: number, teams: number, show: (view: HostView | null) => void): Promise<HostGame> {
    const old = (await get(ref(db, `hosts/${uid}`))).val() as string | null;
    if (old) await remove(ref(db, `games/${old}`)).catch(() => undefined);
    const questions = questionSet.questions.map((q) => prepare(q, poolId));
    // Codes hold dots, which a database key may not: kept as a list.
    const outcomeList = Object.entries(questionSet.outcomes).map(([code, text]) => ({ code, text }));
    const state: GameState = { phase: 'lobby', index: -1, count: questions.length, total: placeOf(questions, 0).total, title: questionSet.title, durationMs: seconds * 1000, ...(teams ? { teams } : {}) };
    for (let attempt = 0; ; attempt++) {
      const code = newCode();
      try {
        await set(ref(db, `games/${code}`), { meta: { hostUid: uid, createdAt: serverTimestamp() }, state, live: { players: 0, answered: 0 }, host: { questions, poolId, outcomes: outcomeList, teamCount: teams } });
        await set(ref(db, `hosts/${uid}`), code);
        const game = new HostGame(code, uid, questions, {}, [], questionSet.outcomes, poolId, teams, {}, show);
        game.listen();
        return game;
      } catch (error) {
        // The code may belong to another open game: try another one.
        if (attempt >= 4) throw error;
      }
    }
  }

  static async resume(uid: string, show: (view: HostView | null) => void): Promise<HostGame | null> {
    const code = (await get(ref(db, `hosts/${uid}`))).val() as string | null;
    if (!code) return null;
    const host = await get(ref(db, `games/${code}/host`)).then((s) => s.val(), () => null);
    if (!host?.questions) return null;
    const rounds: Array<Record<string, Graded> | undefined> = [];
    for (const [i, round] of Object.entries(host.graded ?? {})) rounds[Number(i)] = round as Record<string, Graded>;
    const outcomes = Object.fromEntries(((host.outcomes ?? []) as Array<{ code: string; text: string }>).map((o) => [o.code, o.text]));
    const game = new HostGame(code, uid, host.questions, host.names ?? {}, rounds, outcomes, host.poolId, host.teamCount ?? 0, host.teams ?? {}, show);
    game.listen();
    return game;
  }

  private at(path: string) {
    return ref(db, `games/${this.code}/${path}`);
  }

  private listen() {
    this.stops.push(
      onValue(this.at('state'), (snap) => {
        this.state = snap.val();
        this.onState();
      }),
      onValue(this.at('players'), (snap) => this.onPlayers(snap.val() ?? {})),
    );
  }

  private onPlayers(players: Record<string, { name: string; at: number }>) {
    const changes: Record<string, unknown> = {};
    for (const uid of Object.keys(this.names)) {
      if (players[uid]) continue;
      delete this.names[uid];
      delete this.teamOf[uid];
      changes[`host/names/${uid}`] = null;
      changes[`host/teams/${uid}`] = null;
    }
    const fresh = Object.entries(players).filter(([uid]) => !this.names[uid]);
    fresh.sort((a, b) => a[1].at - b[1].at);
    for (const [uid, player] of fresh) {
      const name = uniqueName(cleanName(player.name) || 'Oyuncu', Object.values(this.names));
      this.names[uid] = name;
      changes[`host/names/${uid}`] = name;
      changes[`results/${uid}/name`] = name;
      if (this.teamCount) {
        const team = nextTeam(this.teamOf, this.teamCount);
        this.teamOf[uid] = team;
        changes[`host/teams/${uid}`] = team;
        changes[`results/${uid}/team`] = team;
      }
    }
    if (Object.keys(changes).length > 0) {
      changes['lobby/names'] = Object.values(this.names);
      if (this.teamCount) changes['lobby/teams'] = Object.keys(this.names).map((uid) => this.teamOf[uid]); // same order as the names
      changes['live/players'] = Object.keys(this.names).length;
      void update(this.at(''), changes);
    }
    this.checkAllAnswered();
    this.emit();
  }

  private onState() {
    const state = this.state;
    if (!state || this.stopped) return;
    clearTimeout(this.timer);
    if (state.phase === 'question') {
      this.listenAnswers(state.index);
      const end = (state.startedAt ?? serverNow()) + (state.durationMs ?? 0) + CLOSE_AFTER_MS;
      this.timer = setTimeout(() => void this.close(), Math.max(0, end - serverNow()));
    }
    // A refresh between "time is over" and the points: finish the points now.
    if (state.phase === 'closed' && !this.closing) void this.grade(state);
    this.photoOf(this.questions[state.index + 1])?.catch(() => undefined); // ready before the next question opens
    this.emit();
  }

  /** The teacher's photo of an own question. */
  private photoOf(question: PlayQuestion | undefined): Promise<string | null> | undefined {
    const place = question?.photo;
    if (!place) return undefined;
    const known = this.photos.get(place);
    if (known) return known;
    const photo = get(ref(db, `ownPhotos/${this.uid}/${place}`)).then((snap) => snap.val() as string | null);
    this.photos.set(place, photo);
    photo.catch(() => this.photos.delete(place));
    return photo;
  }

  private listenAnswers(index: number) {
    if (this.listeningTo === index) return;
    this.stopAnswers?.();
    this.listeningTo = index;
    this.answers = {};
    this.stopAnswers = onValue(this.at(`answers/${index}`), (snap) => {
      this.answers = snap.val() ?? {};
      void set(this.at('live/answered'), Object.keys(this.answers).length);
      this.checkAllAnswered();
      this.emit();
    });
  }

  private checkAllAnswered() {
    const uids = Object.keys(this.names);
    if (this.state?.phase === 'question' && this.listeningTo === this.state.index && uids.length > 0 && uids.every((uid) => this.answers[uid])) void this.close();
  }

  /** Ends the time. First the rules stop taking answers, only then are they read and graded. */
  async close() {
    if (this.closing || this.state?.phase !== 'question') return;
    this.closing = true;
    clearTimeout(this.timer);
    try {
      await set(this.at('state/phase'), 'closed');
      await this.grade((await get(this.at('state'))).val());
    } finally {
      this.closing = false;
    }
  }

  private async grade(state: GameState) {
    const { index } = state;
    const question = this.questions[index];
    const answers = ((await get(this.at(`answers/${index}`))).val() ?? {}) as Record<string, Answer>;
    const { graded, counts } = gradeAnswers(question, answers, state.startedAt ?? 0, state.durationMs ?? 1);
    this.rounds[index] = graded;
    const table = standings(this.names, this.rounds);
    const changes: Record<string, unknown> = {
      [`host/graded/${index}`]: graded,
      'state/phase': 'reveal',
      'state/correct': question.correct,
      'state/counts': counts,
      'state/explanation': question.explanation,
    };
    const teams = teamStandings(table, this.teamOf, this.teamCount);
    for (const row of table) {
      const team = teams.find((t) => t.team === this.teamOf[row.uid]);
      const mine = graded[row.uid];
      const result: Result = { name: row.name, total: row.total, rank: row.rank, of: table.length, last: { index, answered: Boolean(mine), right: mine?.c === question.correct, points: mine?.p ?? 0 }, ...(team ? { team: team.team, teamRank: team.rank, teamsOf: teams.length, teamPoints: team.points } : {}) };
      changes[`results/${row.uid}`] = result;
    }
    if (!this.stopped) await update(this.at(''), changes);
  }

  /** The one big button: start → (time) → ranking → next question … → end. */
  async next() {
    const state = this.state;
    if (!state) return;
    if (state.phase === 'question') return this.close();
    const last = state.index >= this.questions.length - 1;
    // No points in a break, so no ranking after it: straight on to the next question.
    const onward = state.phase === 'reveal' && state.fun && !last;
    if (state.phase === 'reveal' && !onward) {
      const table = standings(this.names, this.rounds);
      const top = table.slice(0, last ? 3 : 5).map(({ name, total, rank }) => ({ name, total, rank }));
      const changes: Record<string, unknown> = { 'state/phase': last ? 'end' : 'ranking', 'state/top': top, 'state/nextFun': Boolean(this.questions[state.index + 1]?.fun) };
      if (this.teamCount) {
        changes['state/teamRows'] = teamStandings(table, this.teamOf, this.teamCount);
        if (!last) delete changes['state/top']; // only the teams are on the board during the game
      }
      if (last) this.addOwnTargets(changes);
      await update(this.at(''), changes);
      return;
    }
    if (state.phase !== 'lobby' && state.phase !== 'ranking' && !onward) return;
    const index = state.index + 1;
    const question = this.questions[index];
    const { type, prompt, options } = question;
    const photo = (await this.photoOf(question)) ?? null;
    const nextState = { phase: 'question', index, ...placeOf(this.questions, index), count: state.count, title: state.title, durationMs: state.durationMs, ...(this.teamCount ? { teams: this.teamCount } : {}), question: { type, prompt, options, label: labelOf(question, state.title), ...(question.own ? { own: true } : {}), ...(question.pic ? { pic: question.pic } : {}), ...(photo ? { photo: true } : {}) }, startedAt: serverTimestamp() };
    // Only the open question's photo is in the game, and it comes together with the question.
    await update(this.at(''), { state: nextState, photo, 'live/answered': 0 });
  }

  /** The end: every student gets their own result per learning outcome, next to the class result without names. */
  private addOwnTargets(changes: Record<string, unknown>) {
    const all = new Map(byTarget(this.questions, this.rounds).map((row) => [row.target, row]));
    for (const uid of Object.keys(this.names)) {
      const targets: OwnTarget[] = ownTargets(this.questions, this.rounds, uid).map((mine) => {
        const [theme, code] = mine.target.split('|');
        const row = all.get(mine.target);
        if (code === OWN) return { ...mine, own: true, name: theme, text: '', classRight: row?.right ?? 0, classAnswered: row?.answered ?? 0 };
        return { ...mine, name: code || theme, text: code ? this.outcomes[code] || theme : '', classRight: row?.right ?? 0, classAnswered: row?.answered ?? 0 };
      });
      changes[`results/${uid}/poolId`] = this.poolId;
      changes[`results/${uid}/targets`] = targets;
    }
  }

  /** Takes a student out of the game; the same browser cannot join this game again. */
  async kick(uid: string) {
    await update(this.at(''), { [`players/${uid}`]: null, [`results/${uid}`]: null, [`banned/${uid}`]: true });
  }

  /** A question as it is played, with its answer. */
  question(index: number): PlayQuestion | undefined {
    return this.questions[index];
  }

  /** Closes the game and deletes everything about it. */
  async finish() {
    this.stop();
    await remove(ref(db, `games/${this.code}`));
    await remove(ref(db, `hosts/${this.uid}`));
    this.show(null);
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.stops.forEach((stop) => stop());
    this.stopAnswers?.();
  }

  private emit() {
    if (!this.state || this.stopped) return;
    const { state } = this;
    this.show({
      code: this.code,
      state,
      names: { ...this.names },
      teamOf: { ...this.teamOf },
      answered: state.phase === 'question' && this.listeningTo === state.index ? Object.keys(this.answers).length : 0,
      hard: state.phase === 'end' ? hardest(this.questions, this.rounds) : [],
      targets: state.phase === 'end' ? byTarget(this.questions, this.rounds) : [],
      outcomes: this.outcomes,
      poolId: this.poolId,
      correctText: this.questions[state.index]?.options[this.questions[state.index].correct] ?? '',
    });
  }
}
