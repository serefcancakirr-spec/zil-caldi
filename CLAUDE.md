# Zil Çaldı – working rules for Claude Code

A live classroom quiz, separate from the AI Exam Survival site. Built for a teacher who works only on an Android tablet and is a
beginner: explain simply, step by step, in the teacher's language (usually Turkish).

## How we work
- Small stages. Explain the plan and wait for approval before each stage; new questions need samples approved first.
- After a stage run `bash tests/run-tests.sh` (about 25 s) and give tablet testing steps.
- The repository is public: no passwords, e-mail addresses, school or student names. The teacher asked for pushes straight to `main`.
- Do not use Kahoot's name, colours or shapes. Never write "MEB onaylı".

## Decisions of the teacher
- Look "Kara tahta" (30 Dec 2026, teacher's choice B; replaced the yellow "Teneffüs"): green wall `#234a3c`, slate boards in a wooden frame, white and yellow
  chalk, the red bell on its yellow tile (Baloo 2, kept in the build). Reason: the teacher wants no likeness to Kahoot. So never again: answer boxes in
  four colours, two by two; shapes as answer signs; purple; 1000 points. Options are chalk lines A) B) C) D) (Doğru/Yanlış: D) Y)), the chosen one
  is circled in chalk, the best five are "Tahtaya kalkanlar". Old look: tag `backup/before-kara-tahta` (local only) = commit 41f90fb.
- Points: 16 for right + up to 4 for speed (20 at most). With equal points the faster one is ahead (`Graded.t`); only a full tie shares a rank.
- The board shows only the best five; students see their own rank on their own screen.
- The teacher runs the game from the tablet; the board only shows it (`#/tahta`, opened with the code, no account).
- Content: by grade and by MEB Maarif learning outcomes, all subjects, for the second written exams. Which outcomes are in the exam
  is chosen by the teacher (schools differ): the app never claims to know the exam's scope.
- "Eğlence" games (31 Dec 2026; samples and 1A 2A approved): "Ne oynatacaksın?" Ders / Eğlence at the top of the setup (`src/fun-setup.tsx`). A whole game of fun questions: topics, level or
  "Karışık" (easy to hard, `pickFun`), count, time, teams. Questions lose their `fun` mark, so they give points; `poolId` = `FUN_POOL` ('eglence'). At the end: topics, the most surprising
  question, no PDF and no repeating (`FunEnd`); no practice links for students. Live games only. Breaks inside a lesson stay without points. Test: `fun`.
- "Sonucu PDF yap" (31 Dec 2026; samples and 1A 2A approved): `src/result-paper.tsx`, on the teacher's end screen. An A4 sheet (`.paper`, print styles at the end of `style.css`) for the
  print page of the browser: totals, outcomes or topics (below 60% "Tekrar edilmeli"), the three most missed questions. Never nicknames or the ranking; nothing is stored. Test: `game`.
- "Hata bildir" (31 Dec 2026; samples and 1A 2A approved): only teachers report, about ready and fun questions (not own ones), on the tablet after the answer and at the end of a game
  (`src/reports.tsx`, `src/report-model.ts`). Kept in `reports/<id>` {uid, kind, pool, prompt, theme, outcome?, note?, at}; a teacher only writes, only the owner reads and deletes
  (NEW DATABASE RULES, pasted once by the teacher). The owner sees names from `profiles`; "Listeyi kopyala" leaves out names and uids. When the teacher pastes such a list: check each question,
  show what would change, wait for approval; fix ready questions on the site and import again. Tests: second test of `teachers`, `rules`, `own-model`.
- "Soruları toplu yapıştır" (31 Dec 2026; samples and 1A 2A approved): text from Word, PDF or WhatsApp is cut into questions by fixed rules, no AI (`src/paste-model.ts`: `findQuestions`,
  `stillTo`, `dropped`), looked at in `src/paste-questions.tsx` and saved like other own questions (at most 40, only the ready ones, only on "Kaydet"). Five options: the last wrong one
  goes. No answer, not four options, underlined text, a picture in the prompt, or already there = pink, not saved until the teacher acts. `src/own-form.tsx` = the form shared with
  "Yeni soru yaz". Tests: `paste-model` (also reads every ready question back from plain text) and `paste`.
- Own questions "Sorularım" (31 Dec 2026; samples and 1A 2A 3A approved): a teacher writes own questions (four options or true/false, text only) per grade and subject; setup
  "Sorular nereden gelsin?" = Hazır sorular / Benim sorularım / Karışık (own ones first, the rest ready), own topics can be ticked off. Saved in the account: `own/<uid>/<pool>/<id>`
  (only that teacher reads and writes; NEW DATABASE RULES, the teacher must paste them once). `src/own-model.ts` (pure: limits, `checkDraft`, `pickLesson`), `src/own-questions.tsx`
  (list, form, "Tahtada gör"), `src/board-question.tsx` (the question as on the board; own questions are measured, `fitted`). In results an own topic has the code `*` (`OWN`), so it
  never mixes with a ready theme, and it has no "çalış" link. LIMITS must match `database.rules.json`. Tests: `own-model`, `own`, `rules`, `board` (fullest own questions).
- Team race (31 Dec 2026; samples and 1A 2A 3A approved): "Takım yarışı" on the teacher's setup (off / 2 / 3 / 4). Teams Tebeşir, Silgi, Cetvel, Pergel (`src/teams.tsx`: name,
  colour, drawing). `nextTeam` puts everyone who joins in the smallest team; team points = average of the members, one decimal (`teamStandings`). During the game the board
  shows only the teams, at the end also the best three students. Who is in which team: `host/teams`, `lobby/teams` (same order as the names), `results/<uid>/team…`. No new database
  rules. Tests: `tests/teams.test.ts`.
- Install as an app (teacher's wish, 31 Dec 2026): `public/manifest.webmanifest`, icons from `node scripts/make-icons.cjs`, `src/install.tsx` ("Uygulama olarak yükle" on the
  first page and the teacher's page; steps where the browser offers nothing). `pwa/plugin.ts` writes `sw.js` from `pwa/sw.js` at build time. A page always comes from the net
  first, so there is no update notice; an open game keeps its files. Phones in class save only the core and the questions they use; the installed app saves every subject.
  Practising alone works without internet, a live game does not. Tests: `tests/pwa.test.ts`.
- End of a game on the phone (teacher's wish, 31 Dec 2026): `results/<uid>/targets` = the student's own result per outcome (or theme), next to the class without names
  (`ownTargets`, written once by the host at 'end'; no new database rules). "Bu çıktıyı çalış" opens `#/calis/<pool>/<theme|outcome>`: a round of only that outcome.
  `src/last-game.ts` keeps the result in memory only, so it can be read after the teacher closes the game, until the page is refreshed.
- True/false questions of İngilizce are shown as True / False, `T)` `F)` (teacher's wish; `prepare(seed, poolId)`). The files keep Doğru / Yanlış: saved mistakes are found by that text.
- Questions (teacher's choice, 30 Dec 2026): `Prompt` in `src/look.tsx` writes the question itself (last sentence, `splitPrompt`) bold and the text before it
  normal, on every screen. Options are in thin frames, all the same green (never four colours). Off-white and pale yellow instead of bright white and yellow.
  On the board a prompt over 150 characters goes over the whole width with the options under it in two columns; `fitted` finds the largest size that fits.
  `tests/board.test.ts` tries about 1,340 questions (every length of prompt and options) on three boards at once.

## The app (React 19, TypeScript, Vite 7, Firebase 12)
- Pages by hash: `#/` join, `#/oyna/<code>` student, `#/tahta/<code>` board, `#/ogretmen` teacher, `#/calis` practising alone.
- `src/game-model.ts` pure rules (points, ranks, choosing questions, results per outcome). `src/host-game.ts` runs the game on the
  teacher's tablet: phases lobby → question → closed → reveal → ranking → … → end; after a refresh it resumes. The right answer is
  under `games/<code>/host`, readable only by the teacher, and reaches `state` only after the time is over.
- `src/game-data.ts` shape of `games/<code>`; `database.rules.json` is the real protection (tested in `tests/rules.test.ts`).
  Teachers = `teachers/<uid>: true`. `owner` = one uid, written by hand in the console (only the owner reads `requests`, `teachers`, `profiles`).
- `src/firebase-config.ts` holds the public address of the Firebase project (free Spark plan, europe-west1; not a secret). `VITE_EMULATOR=1`
  builds use the emulators. After changing `database.rules.json` the teacher must paste it into the console (Realtime Database → Rules).
- `.github/workflows/deploy.yml` publishes every push to `main`: https://serefcancakirr-spec.github.io/zil-caldi/
- Closing a game deletes it; opening a new one deletes the teacher's old one. A game left open stays until then.
- On the teacher's tablet only: `zil-caldi:played:v1` = questions already played (new ones come first).

## Practising alone (`#/calis`, stage 1 of the plan below)
- `src/solo.tsx` + `src/solo-model.ts` (pure): grade, subject, topic → 10 questions, no timer, no points, explanation after each. A wrong
  question goes into "Yanlışlarım", a right answer takes it out. No name, no account, and this page never contacts Firebase
  (`src/look.tsx` holds the shared look without Firebase), so it does not use up the free plan's connections.
- On the student's device only: `zil-caldi:mistakes:v1` (`[{pool, theme, key}]`, key = question text + options; corrected questions drop
  out) and `zil-caldi:solo:v1` (questions already seen).
- QR codes (`src/qr.tsx`, made on the device): practice page on the teacher's page (download, copy address), the game on the teacher's
  lobby and on the board.

## Back and leaving (`src/back.tsx`)
- Every page has a "Geri" arrow; the device's back key does the same (a guarded history step). During practice, a live game (student) and a
  running game (teacher) both ask first ("Evet, çık" / "Hayır, devam et"). A student who leaves a game can come back with the same code.

## Other teachers (stage 2, `src/teachers.tsx`, guide `src/help.tsx` at `#/nasil`)
- A new Google account asks (`requests/<uid>`: name, subject, its real e-mail; the teacher chose to see the e-mail). The owner taps Onayla
  (`teachers/<uid>` + `profiles/<uid>` {name, subject}; the request with the e-mail is deleted) or Reddet, and can take a teacher out later.
- Every teacher can invite (QR to `#/ogretmen`); there a teacher who is not the owner finds their own code for the console.
- On the new teacher's device only: `zil-caldi:asked:v1`, so "Onaylandın!" is shown once.
- Emulator tests sign in as another teacher with localStorage `test-teacher` (only in `VITE_EMULATOR` builds).

## Plan approved by the teacher (each stage still needs samples and approval)
- 1 practising alone: built. 2 other teachers: built (the console needs the new rules and `owner` once).
  3 classes: class code, nickname + personal code (no account), results stored, game mistakes go to "Yanlışlarım", each teacher sees only
  own classes, deleted at the end of the school year; the school must agree first (minors' data, KVKK). 4 repeat tasks and follow-up.

## Questions
- `src/questions/<grade>-<subject>.json` are GENERATED by `bash scripts/import-questions.sh <ai-exam-survival folder>` from that site
  (Quiz Center, plus the grade 8 and 9 "Test provası" questions). Do not edit them by hand: fix the question on the site and import again.
  Texts too long for the board are left out unless their outcome would have no question. First option = correct; mixed per game.
- Grade 8 follows the earlier programs (units, no outcome codes). English 10–11 has only B1 grammar and vocabulary, not themes.
  Grade 12 is not included (the Maarif program has not reached it). Doğru/Yanlış questions: `scripts/true-false.ts`.
- Questions written only for this app: `scripts/own/<grade>-<subject>.txt` (format in `scripts/own-questions.ts`), joined by the import. Grades 10
  and 11, every outcome (first term first, then second term, order of the MEB 2026-2027 frame plans): 3 multiple choice + 1 Doğru/Yanlış per outcome, Edebiyat and İngilizce 10 per theme.
  Din Kültürü has no frame plan on the MEB page: units 1-3 are an estimate. Grade 11 İngilizce follows the plan's own themes (Future Jobs …).
  After a change: import again, run the tests. `node scripts/make-review.mjs <folder>` makes a PDF per subject for a teacher to check;
  codes such as KİM10-5 = the 5th question in the file. Never "MEB onaylı".

- Grade 9 (30 Dec 2026, plan 1A 2A, 10 samples approved): 416 own questions fill the site's up to at least 6 per outcome (Edebiyat 25 per theme; FİZ.9.3.6 had
  none before; İngilizce already has 20 per theme). `scripts/option-fixes-9.json`: options of the site's grade 9 questions made equally long at import (the
  site is unchanged; the import stops if a fix no longer fits).
- Grades 10–11 (30 Dec 2026, 10 samples approved): 179 more own questions, so Felsefe and Tarih have at least 8 per outcome and Edebiyat 25 per theme (mostly
  short original texts to interpret). Options of 265 older questions made equally long: the site's in `scripts/option-fixes-10-11.json`, our own directly in
  `scripts/own`. `model.test.ts`: in grades 9–11 the right answer is the longest in at most 30% of each subject.
- Grade 8 (30 Dec 2026, 10 samples approved): 215 own questions (`scripts/own/8-*.txt`, LGS style: a short situation, experiment or text), so Din, İnkılap and
  Fen have 30 per unit and Türkçe Paragraf 30 (the other Türkçe topics 20). 301 of the site's questions got balanced options (`scripts/option-fixes-8.json`; `model.test.ts`
  checks grades 8–11). The import also rewrites "İlk cümlede …" in explanations, because the options are mixed (`placeless`). Total 6,165 questions, own 3,938.
- Edebiyat 9–11 (31 Dec 2026, 8 samples approved): 66 more own questions (12, 24, 30), so every outcome of a theme has at least 4 (`model.test.ts` checks it). Total then 6,231, own 4,004.

## Questions with a drawing (31 Dec 2026; "Parça 1", 5 sample screens approved)
- 60 in grade 9: Matematik 20, Fizik 15, Coğrafya 15, Biyoloji 10 (at the end of `scripts/own/9-*.txt`). Mark `! <name> | <what it shows, without the answer>`
  in the question; the imported row has `pic: { name, alt }`. The game state holds only this, so no database rule changed. Total 6,291 questions, own 4,064.
- Every drawing is made here (nothing copied): `scripts/pictures/9.ts` with the tools in `draw.ts` → `node scripts/make-pictures.ts` → `src/pictures/<name>.svg`
  (generated, do not edit). Outline of Türkiye: Natural Earth, public domain. A name with `-harita-` is a wide picture. Look at each new drawing next to its answer.
- `src/picture.tsx` shows it: board question and answer screen, tablet, phone, solo practice, most-missed list, PDF, reports. The files load when needed; an installed app keeps all.
- A question with a drawing needs a text no other question has (the app finds questions by their text). `tests/pictures.test.ts`, `model.test.ts`, `board.test.ts` check them.
- Grade 10 (31 Dec 2026; samples approved): 60 more (Matematik 15, Fizik 15, Kimya 10, Biyoloji 10, Coğrafya 10), drawn in `scripts/pictures/10.ts`, at the end of
  `scripts/own/10-*.txt`. Total 6,351 questions, own 4,124, 120 drawings. They come on top of the 3 + 1 questions per outcome.
- Grade 11 (the same samples and plan): 60 more, the same numbers per subject, drawn in `scripts/pictures/11.ts`. Total 6,411 questions, own 4,184, 180 drawings.
- Grade 8 (samples and plan approved): 60 more (Matematik 25, Fen Bilimleri 25, İnkılap Tarihi 10), drawn in `scripts/pictures/8.ts`; Matematik has its own file now
  (`scripts/own/8-matematik.txt`, drawings only). Total 6,471 questions, own 4,244, 240 drawings.
- Grades 5, 6 and 7 (12 samples and plan approved; all three together at the teacher's wish): 180 more, 60 per grade (Matematik 25, Fen Bilimleri 25,
  Sosyal Bilgiler 10), drawn in `scripts/pictures/5.ts`, `6.ts`, `7.ts` with the shared shapes of `kit.ts`. Total 6,651 questions, own 4,424, 420 drawings.
- Every grade 5-11 has 60 now.

## A photo in the teacher's own question (31 Dec 2026; "Parça 2", 5 sample screens approved)
- `src/crop-photo.tsx`: camera or gallery → crop (corners, frame, keys), turn → small JPEG as text (at most 130,000 characters, long side 1000 px, a little
  darker so paper does not dazzle). Drawn anew on the device, so the camera's place and time are gone. A note about faces, names and book pages.
- Kept apart from the questions: `ownPhotos/<uid>/<1..50>` (the 50 places are the limit, also in the rules); the question holds only `photo: "<place>"`.
  Question and photo are always written together (`changesFor` in `own-model.ts`): a changed photo keeps its place, a removed one or a deleted question frees it.
- Game: `HostGame` puts only the open question's photo at `games/<code>/photo`, in the same write as the question; gone with the next question or the game.
  `state.question.photo` is only `true`. Lists and the PDF read the teacher's own copy (`OwnPhoto`).
- No photos in "toplu yapıştırma" and none in solo practice. Needs the rules of 31 Dec 2026; with older rules everything without a photo still works.
- `tests/photo.test.ts` (whole flow), `rules.test.ts`, `own-model.test.ts`, `board.test.ts` (long texts with a photo).

## Fun questions between lesson questions (30 Dec 2026; plan 1A 2A 3A and 12 samples approved)
- Teacher's setup: "Araya eğlence sorusu koy" (off at first): one after every 5 lesson questions (`withFun`), each from another topic, new ones first
  (`zil-caldi:fun:v1` on the teacher's tablet). Level by grade (5–6 Kolay, 7–8 Orta, 9–11 Zor, `levelFor`), can be changed.
- No points, no ranking screen after it, not counted in "Soru n / N", not in the class results. Live games only, not in `#/calis`.
- 240 questions (6 topics × 40: Kolay 13, Orta 14, Zor 13; each with both Doğru and Yanlış sentences): `scripts/fun/*.txt` → `node scripts/make-fun.ts` → `src/fun.json`.
  Suitable for students, no pictures or recordings (copyright), no violent series, politics or private lives of celebrities.
- 31 Dec 2026 (teacher: "Sorular güncel olsun", 12 samples approved): 60 dated questions removed, 120 about 2025–2026 added (the last ones of each level),
  every fact checked in the news. A fact that can change carries its year in the question, so it stays true. Renew the current half at the start of a term.

## Where we are
- 1 sample screens: approved. 2A live game with 30 virtual students in the emulators: built and tested.
- 2B Firebase project made by the teacher, app connected and published; the teacher signs in and opens the game screen.
- Own questions for grades 10 and 11: first term (746) and second term (694) done, 1440 in all; tested by the teacher for the first term;
  subject teachers' check still open (PDFs from make-review; with a git ref it prints only the questions added after it). New blocks go at the END
  of a file so the review codes (e.g. KİM10-5) never change.
- Practising alone and QR codes: built and tested; tested and approved by the teacher.
- Grade 7 (30 Dec 2026, list and 12 samples approved, 1A 2A): 596 own questions, the site has none for this grade. Maarif: Matematik 30,
  Fen 35, Sosyal Bilgiler 17, Din Kültürü 17 outcomes, 4 questions each (3 + 1 Doğru/Yanlış); outcome texts and themes in
  `scripts/own/outcomes-7.json`. Türkçe 10 language topics and İngilizce 10 units, 10 questions each. İngilizce follows the 10 units of the
  2026-2027 frame plan (Appearance and Personality … Planets), not the 8 Maarif themes (teacher's choice). Subject teachers' check open.
  Never name an option by its place in an explanation ("ikinci cümle"): options are mixed.
- Grade 6 (30 Dec 2026, list and 12 samples approved): 564 own questions, same format and import as grade 7 (`scripts/own/6-*.txt`,
  `outcomes-6.json`). Maarif: Matematik 24, Fen 36, Sosyal Bilgiler 18, Din Kültürü 18 outcomes, 4 questions each; Türkçe 10 language topics
  and İngilizce the 8 Maarif themes (School Life ... Life in the Universe and Future), 10 questions each. Subject teachers' check open.
- Option lengths (30 Dec 2026, teacher approved): the right answer must not stand out as the longest option. Sosyal Bilgiler and Din Kültürü
  of grades 6 and 7 were balanced (longest in at most about 20% of the questions); write new questions the same way.
- Grade 5 (30 Dec 2026, list and 12 samples approved): 528 own questions, same format and import as grades 6 and 7 (`scripts/own/5-*.txt`,
  `outcomes-5.json`, 87 outcomes): Matematik 92, Fen 108, Sosyal 76, Din 72 (4 per outcome), Türkçe 100 (10 topics), İngilizce 80 (8 themes).
  53 pools, 5,355 questions, own 3,128. Written for the app; subject teachers' check welcome. Never "MEB onaylı".
- Wishes of the teacher for later (plan and samples first): more questions for grades 8–11.
- Next: 2C trial in class; proposed order for questions: grade 5, then more for 8-11; stage 3 of the plan; later an own-question editor, more question types, team mode and teacher reports. Each needs approval.
