# Refactor plan: small files, one job each (SRP), plus SOLID where it pays

Status (2026-12-22): **all phases done** (0 to 2 directly in PR #16, 3 to 8 as PRs into the refactor branch). Open: merge PR #16 into `main`, deploy, the owner's iPhone checklist; step 6.3 only if the owner asks. Sections 1 and 2 describe the code as it was before.

Owner decisions (2026-12-21, "apply recommended options"):

1. Rule 10 as written in section 3, limit 300 lines.
2. Duplicate `UI_UK` keys: earlier copies deleted (the later value already won, nothing on screen changed).
3. e2e in CI: yes, as a separate job, with `--ignore-snapshots` (the runner's fonts differ from the sandbox where the visual snapshots were made).
4. One PR per phase, one commit per step inside it. Changed the same day: `claude/funny-wright-61h5ku` is the refactor branch (PR #16 into `main`, merged once at the end). From Phase 3 on, each phase has its own branch and PR into the refactor branch, merged as soon as it passes.
5. Phase 6.3 (merging CSS override blocks): later.

Goal: split the large, fragile files into small files with one job each, make that a permanent rule in `AGENTS.md`, and apply the other SOLID principles only where they remove real risk or real repeated work. **No user-visible change at any step.** Every step is a pure move or a behaviour-preserving restructure, checked by the existing tests.

## 1. Where we are (measured 2026-12-21)

| File | Lines | Problem |
|---|---|---|
| `app/page.tsx` | 5,497 | Everything: types, storage, migrations, tips, 550 lines of Ukrainian meanings, localisation, speech, the `Home` component (lines 1683 to 4794: 68 `useState`, 32 effects, all screens) and 20 smaller components. Any change risks unrelated breakage (AGENTS.md rule 1 exists because of this). |
| `app/word-data.ts` | 6,781 | Mostly data (fine), but the raw source list, word fixes, topic fixes, split words, hints and the assembly of `GOETHE_WORDS` all live together. |
| `app/globals.css` | 1,140 (lines 1 to 128 are minified, so really much more) | One file, versioned override blocks (`v5` ... `v28b`) that win by order. Finding the rule that applies to an element means reading the whole file. |
| `lib/i18n.ts` | 1,315 | Pure data. Fine as is, except 63 duplicate keys (see Phase 0). |
| `components/perch/Perch.tsx`, `components/tutorial/Tutorial.tsx` | 352, 322 | Slightly over the limit but already one job each. Leave until next touched. |

Inside `Home`, the jobs mixed together are:

- loading and saving all `wortly-*` keys (effects at 1805 to 1975, 60 `localStorage` calls in the file);
- building sessions and queues, Refresh known, rounds, scores, history;
- answer fields for six drills, Check, Next, Skip, status changes;
- the iOS session window: `visualViewport`, `session-lock`, touch lock, debug panel (2242 to 2388);
- keyboard holding (`proxyRef`, `holdKeyboard`, 7 focus effects);
- swipe deck; mascot timers; tutorial flow;
- word dialog (12 fields + photo), Word bank filters;
- all JSX (3474 to 4794).

Safety net today: 83 unit tests, 98 e2e tests (about 6 min), 5 visual snapshots. **Gaps:** CI runs only unit tests and the build; nothing type-checks the code (Vite strips types), so a forgotten import after a move is not a build error, it is a runtime `ReferenceError`. `npx tsc --noEmit` currently reports 80 errors (63 duplicate keys in `UI_UK`, 2 in `page.tsx`, the rest are missing Node types in config and e2e files).

## 2. Traps found while planning (must go into AGENTS.md with the rule)

1. **Translation does not cross component borders.** `localizeNode` rewrites the strings of the JSX tree it is given, but it cannot see what a child component renders. Every extracted component that shows text must call `localizeNode(..., useContext(LocaleContext))` on its own output (as `WordBankCard`, `SortWordBody` etc. already do). Forgetting it shows English in the Ukrainian UI, and `ukrainian.spec.ts` only covers the main screens. Phase 5.4 adds a helper so it cannot be forgotten.
2. **Effect order.** React runs effects in the order they are declared, and runs a child's effects before its parent's. Moving effects into custom hooks called in the same order keeps the order. Moving an effect into a child component changes it. Effects that depend on `ready` or on each other (load, then persist; status signature; queue rebuild) stay in `Home` via hooks, never in children.
3. **DOM order and class names are API.** Tests and CSS depend on them (`.sort-deck > .practice-card.swipeable`, the deck cards coming after the top card, `[data-tour]`, `[data-perch-home]`, `[data-result]`). An extracted component renders exactly the same elements in the same order. No wrapper `<div>`s; use the same root element or a fragment.
4. **`SessionFooter` is a portal.** Its buttons are not inside `[data-result]`. Keep `SessionFooterContext` provided where it is now.
5. **CSS order is behaviour.** Later blocks override earlier ones. A CSS split must import the pieces in exactly the current order.
6. **Storage keys never change** (AGENTS.md "Data and persistence"). Moving code that reads or writes a key must not rename it, reshape it or change when it is written.
7. **Rollback constants stay together and easy to find** (`COMPACT_ON_PHONES`, `AUTO_KEYBOARD`, `PERCH_ENABLED`, `ROUND_SIZE`, `WORD_PICTURES_ENABLED`). They move to one file, `app/config.ts`, and AGENTS.md is updated in the same PR.
8. **Never `--update-snapshots`.** If a visual snapshot changes during a refactor, the refactor is wrong.
9. **iOS code cannot be verified here.** The session window and keyboard hooks (Phase 3.6, 3.7) are moved verbatim and need the owner's manual iPhone checklist before deploy.

## 3. The rule (text to add to AGENTS.md, "Working rules", as rule 10)

> 10. **One job per file (SRP).** A file has one reason to change. Components, hooks and `lib/` modules stay under **300 lines**; `app/page.tsx` only wires hooks and screens together. Pure data tables (word lists, translations, emoji, tips data) are exempt. When a change would push a file over the limit or give it a second job, split first, in its own commit, with no behaviour change, then make the change. New behaviour goes into a new module, never into `page.tsx`. `tests/unit/file-size.test.ts` enforces this with a ratchet: files already over the limit may only shrink. Before splitting, read "Splitting safely".

And a new section **"Splitting safely"** with the 9 traps from section 2, plus the per-PR checklist from section 5.

## 4. Steps

Each numbered step is **one small PR** (or one commit if the owner prefers fewer PRs). Each ends with the checklist in section 5. Order: safety net first, pure moves next, the fragile hooks after that, SOLID changes last (they get small and safe once the code is split).

### Phase 0: safety net and the rule (1 PR) - DONE 2026-12-21

- **0.1 Type check.** Add `"typecheck": "tsc --noEmit"` to `package.json`. Make it pass:
  - add `@types/node` as a dev dependency (config files and two e2e specs use `path`, `__dirname`, `Buffer`);
  - fix the 2 errors in `page.tsx` (type-only: a `Status | "priority"` cast at line 1846, and a dead comparison `m.id === "conjugation"` at line 3719 whose list has no `conjugation` entry; keep the runtime result identical);
  - `UI_UK` duplicates: delete the **earlier** copy of each duplicated key. The later one already wins at runtime, so nothing on screen changes. This was listed under "Owner to decide": **needs the owner's OK.** Add a unit test that fails on duplicate keys.
- **0.2 CI.** Add `npm run typecheck` to `.github/workflows/ci.yml` and `deploy.yml`, and to "Definition of done". Optional (owner decides): run `npm run test:e2e` in CI too (about 6 min per push; the visual specs may need to be excluded if the runner's Chrome renders differently).
- **0.3 Ratchet test** `tests/unit/file-size.test.ts` (no new dependency, plain `fs`):
  - scans `app/`, `lib/`, `components/` (not `components/ui/`, `vendor/`, `tests/`), `hooks/`, `main.tsx`, `persist.ts`;
  - limit 300 lines;
  - `EXEMPT`: data files (`app/word-data.ts` and later `app/words/source-words.ts`, `lib/i18n.ts`, `app/word-emoji.ts`, `app/verb-forms.ts`, `app/separable-prompts.ts`, the future `lib/uk-meanings.ts` and tips data);
  - `CEILING`: today's sizes for `app/page.tsx` (5,497), `app/globals.css` (1,140), `Perch.tsx` (352), `Tutorial.tsx` (322). Fails if a file grows past its ceiling, and also if a file shrank by more than 20 lines without lowering its ceiling, so the ratchet keeps up.
- **0.4 AGENTS.md:** rule 10, "Splitting safely", the new commands, the Files table entry for this plan.
- **0.5 Baseline.** Before any move: `npm run test:all` green, visual snapshots unchanged, note the byte size of `dist/index.html` and save a copy of the built CSS (`dist/index.html` inlines it) for the CSS phase comparisons.

### Phase 1: pure code out of `page.tsx` (lines 1 to 1682) - DONE 2026-12-21

Done as planned, with these differences: labels live in `lib/labels.ts` (with `stateLabel` and `kinds`); meanings in `lib/meanings.ts` (not `lib/words.ts`); `createBackupPayload` moved unchanged (the storage parameter comes with 5.2); `slug` lives in `lib/storage.ts` (only the v3 migration uses it). `SessionFooter` stays for 2.4. Imports that were already unused in `page.tsx` (`Children`, `DialogHeader`, `BackupPayload`) were dropped. New unit tests: `storage`, `session-keys`, `progress`, `tips`, `meanings`, `localize` (31 tests, in-memory `localStorage` in `tests/unit/memory-storage.ts`). Result: `page.tsx` 5,497 to 3,919 lines; `dist/index.html` 0.2 % smaller (the removed duplicate keys). Baseline and after: e2e 98/98.

Original steps:

Moves only: cut, paste, export, import. No renames, no logic edits. After each move, add unit tests for what just became importable (characterisation tests: they record today's behaviour, odd cases included).

- **1.1** `app/types.ts` (`Drill`, `Mode`, `HistoryMode`, `Status`, `ProgressItem`, `SessionScore`, snapshots, `WordEdit` ...) and `app/config.ts` (the 5 rollback constants plus `SWIPE_COMMIT_PX`, `TEXT_MODES`, `WORD_BANK_BATCH`, `EMPTY_SESSION_SCORE`). Update AGENTS.md "Constants" to point at `app/config.ts`.
- **1.2** `lib/storage.ts`: `parseStored`, `persistWithBackup`, `isProgressRecord`, `restoreProgress`, `restoreCustom`, all `restore*Snapshots` / `restore*Queues`, `restoreOrderSeeds`, `restoreSessionScores`, `restoreSessionHistory`. Tests: the v3 to v4 progress migration (today covered only by e2e), corrupt JSON, missing keys.
- **1.3** `lib/session-keys.ts`: `practiceSessionKey`, `orderSessionKey`, `scoreSessionKey`, `createOrderSeed`, `renewOrderSeed`, `orderSeedFor`, `hash`, `seededHash`, `slug`. Tests: key formats are frozen (they are stored).
- **1.4** `lib/progress.ts`: answer stats (`answerMistakes`, `answerCorrect`, `answerAccuracy*`, `normalizeAnswerStats`, `normalizeAccuracyStats`), `inferLegacyStatus`, `state`, `stateLabel`, `required`. Tests for accuracy and status.
- **1.5** `lib/words.ts`: `kinds`, `genderClass`, `label`, `hasPlural`, `pluralText`, `hasConjugation`, `conjugationText`, `SAME_GERMAN`, `meaningsOf`, `meaningAnswer`, `ukMeaningAnswer`, `meaningAnswerText`, `germanAnswerText`, `meaningForLocale`, `defaultHint`, `isDefaultHint`. Tests for `meaningAnswer` (same German text, different meaning).
- **1.6** Tips: data (`SPECIFIC_MEMORY_TIPS`, `WORD_FAMILIES`, `MASCULINE_PEOPLE`, `FEMININE_PEOPLE`, `MASCULINE_TIME`, `ARTICLE_COMPOUND_TIPS`, `SEPARABLE_VERBS`, `SEPARABLE_PREFIXES`) to `app/tips-data.ts` (exempt), logic (`articleTip`, `builtInTip`, `memoryTip`) to `lib/tips.ts`. Tests: a sample of words and their tip.
- **1.7** `lib/uk-meanings.ts` (`UK_MEANINGS`, 550 lines, exempt) and `lib/localize.tsx` (`LocaleContext`, `localizeText`, `localizeNode`). Tests: `localizeText` patterns (counts, "moved to", rounds).
- **1.8** `lib/speech.ts` (`playGerman`, `playWord`, `playPlural`), `lib/session-labels.ts` (`sessionProgressLabel`, `sessionModeName`, `practiceListName`, `historyListName`), and `createBackupPayload` into `lib/backup.ts` taking the storage as a parameter (see 5.2). Extend `backup.test.ts`.

Result: `page.tsx` about 3,800 lines, all of it React.

### Phase 2: leaf components out of `page.tsx` (lines 4794 to 5497) - DONE 2026-12-21

Done as planned, one component per file; `WordStats` went to `components/word/` (it shows one word's numbers). Moves checked line by line, bundle size identical, `page.tsx` 3,919 to 3,191 lines. e2e: 97/98 in the full run; the miss was the `complete screen` screenshot (only the mascot's pixels differed). On repeat it failed 1 of 4, then passed 44 of 44; the Phase 1 commit passed 14 of 14. The diff is always Wursti's win pose, drawn by code this phase did not touch (`pixel-fx.tsx`, CSS `v20`), so it is recorded as a timing flake, not changed. Watch it in Phase 3.

Original steps:

They already take props and already localise themselves, so these are moves. Same root elements, same class names.

- **2.1** `components/word/`: `WordTitle`, `SortWordBody`, `PluralSpeechButton`, `ConjugationSummary`, `PastSummary`, `ArticlePicker`.
- **2.2** `components/stats/`: `SortCounts`, `SessionSummary`, `SessionHistory`, `AccuracyChart`, `ActivityChart`, `WordStats`.
- **2.3** `components/bank/`: `WordBankGrid`, `WordBankCard`, `AccuracyRangeFilter` (keep `memo`).
- **2.4** `components/session/`: `Result`, `SessionFooter` with `SessionFooterContext`.

Result: `page.tsx` about 3,100 lines (just `Home`).

### Phase 3: state and effects out of `Home` into hooks, 13 PRs

**DONE 2026-12-21**, one PR (decision 4), two commits. Every effect body moved verbatim; `Home` has no effects left, and the hook calls keep the original effect order (checked against the Phase 2 file: load, the 13 save effects, queue, swipe nudge, keyboard and window effects, Refresh fill, stale-session cleanup, round marks, round focus, run timer, History). `page.tsx` 3,191 to about 1,900 lines; 14 hook files, all under 300 lines. Differences from the list below: `changeLocale` stayed in `Home` (it moves with the Settings menu in 4.1); `useSettings` is `useDisplaySettings` + `useFxOffClass`; the round arithmetic became a pure `lib/rounds.ts` (`sessionRounds`, unit tested); 3.11 is `use-session-queue.ts` (queue, Refresh fill, stale cleanup, History log) plus `use-session-actions.ts` (`resetSession`, `restartRefresh`, `chooseMode`, `selectTopic`); `result`, `checked`, `revealed` and the session state stay in `Home` (the load effect and several hooks share them), so `useGrading` takes them as parameters; `withExit`, `changeWordStatus`, `moveCurrentWordTo`, backup download and restore stay in `Home` for now (Phase 4/5). Bundle 8 kB larger (0.6%, 2 kB gzipped): hook parameters are named objects, and property names survive minification. Owner's iPhone checklist before the next deploy (keyboard and session-window code moved).

One hook per PR, in `hooks/`. Each hook is called from `Home` **at the position where its state and effects were declared**, so effect order is unchanged (trap 2). Hooks get what they need as parameters and return what `Home` needs; no global context. Order goes from independent to central:

- **3.1** `useSettings`: `locale`, `animations`, `perchOn`, the `fx-off` effect, `changeLocale`.
- **3.2** `useWordEditor`: `dialog`, `editing`, the 12 `new*`/`edit*` fields, `photoDraft`, `openEdit`, `save`, `savePhoto`, `choosePhoto`.
- **3.3** `useWordBankFilters`: `search`, `visibleWordCount`, `bankStatus`, `bankKind`, accuracy range, the filtered list, `copyFiltered`.
- **3.4** `useAnswerForm`: the answer fields for all drills (`meaning`, `recall`, `article`, `plural`, conjugation, past, separable), shake state, and one `clearAnswers()`.
- **3.5** `useMascot`: `streak`, `streakBroke`, `cheer`, `charRun` and their timers.
- **3.6** `useKeyboardHold`: `proxyRef`, `holdKeyboard`, `keepFocusDown`, `keepFieldFocus` and the 7 focus and blur effects (2222, 2228, 2397, 2410, 3274, 3285, 3298). **Verbatim.** Owner's iPhone checklist before deploy.
- **3.7** `useSessionWindow`: viewport following, `session-window`/`session-lock`/`session-short`, touch lock, `?debug=1` panel (2242 to 2388). **Verbatim**, the single most fragile block. Owner's iPhone checklist before deploy.
- **3.8** `useSwipeDeck`: `swipeRef`, `deckOf`, `setSwipeOffset`, `resetSwipe`, `flyCard`, `swipeDemoFor`.
- **3.9** `useStoredData`: the first-load effect (1805 to 1910), `ready`, and the persist effects (1911 to 1975). Returns the stored state and setters.
- **3.10** `useRounds`: `roundMarks`, `scoreBetween`, `roundScore`, `sortCounts`, `roundBreak`, `roundAck`, the round-mark effects (3226, 3233).
- **3.11** `usePracticeSession`: `sessionIds`, `sessionDone`, `sessionScore`, `orderSeed`, history, `reset`, `resetSession`, `openSession`, `chooseMode`, `selectTopic`, the queue rebuild effect (2117) and the status-signature effect (2530). Possibly split off **3.11b** `useRefreshSession` (`refreshIds`, `refreshTotal`, `refreshRound`, `restartRefresh`, effect 2515), since Refresh known already has its own code path.
- **3.12** `useGrading`: `question`, `resolved`, `check`, `result`, `checked`, `advanceNow`, `addLearningNow`, `skipNow`, `moveCurrentWordTo`, `changeWordStatus`.
- **3.13** `useTutorialFlow`: `tutorial`, `tourReturn`, `startTour`, `enterTourStep`, `closeTour`.

Result: `Home` logic is about 150 lines of hook calls; the JSX (about 1,300 lines) is still inline.

### Phase 4: screens out of `Home`'s JSX, 6 PRs

**DONE 2026-12-21**, one PR, two commits. `page.tsx` 1,904 to 281 lines; its `CEILING` entry is gone. JSX moved verbatim with a script that works out each component's props and imports from the type checker; every component localizes its own output. Differences from the list below:
- 4.3 became `SessionScreens` (the whole screen chain in one component, so React reuses the DOM between the Ready card, round break, question and end screens exactly as before; separate components per screen would remount where the old code reused), `QuestionView` and `SessionHeader`. `SessionWindow` and `PracticeTab` were not needed: the trainer `div` and the Practice layout are short and stay in `Home`. `SortDeck` is inside `QuestionView`.
- Long prop lists are grouped by what they belong to, not by screen: `q` (`lib/current-question.ts`, the question's derived values, pure), `answers` (`useAnswerForm`), `outcome` (`lib/checked-outcome.ts`, pure), `rounds` (`sessionRounds`), `mascot`, `actions`, `swipe`, `flow`, `filters` (`useWordBankFilters`), `editor` (`useWordEditor`). The drill components take single fields (Interface Segregation, 5.3).
- To get `Home` under 300 lines, three more pieces left it: `hooks/use-word-lists.ts` (the word-list memos), `hooks/use-word-status.ts` (`changeWordStatus`, `moveCurrentWordTo`) and `cardExit` (in `use-swipe-deck.ts`). Small handler moves: `openNew` (Add word) into `useWordEditor`, `chooseFocus` (Practice list) into `useSessionActions` (with a guard for Sort and Refresh, where the picker is never shown), `downloadBackup`/`importBackup` into `lib/backup-file.ts` (they take the locale).
- New unit tests: `question.test.ts` (8).
- **Snapshot updated with the owner's OK (2026-12-21):** the visual test "complete screen" failed after `QuestionView` became a component: 354 to 356 pixels inside Wursti on the end screen differ (the 5x sprite sits on half pixels, and Chrome rounds its edges one pixel differently). The DOM, the boxes and the animations are identical. Proof that the old baseline is a stale raster, not a layout change: with the code from before the split, making the end screen lay out again (`display: none` and back) gives exactly the same picture as the split code. `session-complete-linux.png` was updated; only Wursti's box changed.

Each screen gets **only the props it uses** (Interface Segregation, see 5.3). Each calls `localizeNode` on its own output (trap 1). Same elements, same order (trap 3).

- **4.1** `components/app/AppHeader.tsx` and `SettingsMenu.tsx` (brand, Settings menu, Add word, backup and restore inputs).
- **4.2** `components/practice/CategoryPicker.tsx` (`categoryStrip`), `ModePicker.tsx`, `StartCard.tsx`, `PracticeTab.tsx`.
- **4.3** `components/session/SessionWindow.tsx`, `SessionHeader.tsx`, `RoundBreak.tsx`, `CompleteScreen.tsx`, `SortDeck.tsx`.
- **4.4** `components/drills/`: `MeaningQuestion`, `RecallQuestion`, `FormsQuestion`, `ConjugationQuestion`, `PastQuestion`, `SeparableQuestion` (the per-mode branches around 3961 to 4320).
- **4.5** `components/bank/WordBankTab.tsx`, `BankToolbar.tsx`, `BankStats.tsx`.
- **4.6** `components/word/WordDialog.tsx`.

Result: `app/page.tsx` under 300 lines; its `CEILING` entry is removed.

### Phase 5: other SOLID principles, only where they pay off - DONE 2026-12-21

**DONE 2026-12-21**, one PR (decision 4), three commits, no behaviour change:
- 5.1 `lib/drills/` (one definition per drill, `DRILL_LIST`, `drillOf`, `shownDrill`) and `components/drills/question-views.tsx` (`QUESTION_VIEWS`). Done in one PR, not one per drill. Grading, result chips and rows, the article rule, the list filter, the built-in hint, the empty-list text and the drills menu read the registry. The question components keep their narrow props (5.3); the registry maps a shared contract onto them with plain render functions, so element types and DOM reuse stay as before. Left per-drill on purpose: the extra line on the result card (`Result.tsx`, three small JSX branches) and Refresh's Keep known rule. `drills.test.ts`: every drill through the same contract, plus the old rules (eligibility checked against the old filters over all 699 words).
- 5.2 `lib/storage-keys.ts` (`STORAGE_KEYS`, `KeyValueStore`); no key literal is left in the code; `lib/storage.ts`, `createBackupPayload` and the order-seed helpers take the store (default `localStorage`). The whole table is frozen by a test; migrations and backup are tested on an in-memory store. Hooks still use `localStorage` directly (they are the browser edge).
- 5.3 Nothing to change: props are grouped and narrow, and the only contexts are still `LocaleContext`, `SessionFooterContext`, `PictureContext`. No `SessionActionsContext` was needed.
- 5.4 `TEXT_PATTERNS` and `NODE_PATTERNS` tables in `lib/localize.tsx` (same order as the old chain; compared with the old code on 5,382 strings, identical), and `useLocalized()`, used by the 22 components that needed the locale only for that.

Ranked by value. Each is optional and its own PR (or small series).

- **5.1 Open/Closed: a drill registry (biggest win).** Today a drill is spread over about 100 `mode === "..."` / `resolved === "..."` checks: eligibility, Smart mix choice, needs-article, text mode, checking, result chips and rows, labels, history names. Adding or changing a drill means finding all of them. Plan: `lib/drills/<drill>.ts` exports one `DrillDefinition` (`id`, labels, `eligible(word)`, `needsArticle`, `isTextMode`, `check(word, answers)` returning the shared result shape, `resultChips`/`resultRows`), plus its question component from 4.4; `lib/drills/index.ts` is the registry. The `if`/ternary chains become lookups. Migrate one drill per PR (Meaning first, the simplest; Conjugation and Past last). Adding a drill then means one new file plus one registry line. Liskov in practice: every drill honours the same `check` contract, so `Result`, rounds and scores never special-case a drill; unit tests run every drill through the same contract tests.
- **5.2 Dependency Inversion: storage behind an interface.** `lib/tutorial.ts` already takes `localStorage` as a parameter; do the same everywhere: a `KeyValueStore` type (`getItem`, `setItem`, `removeItem`), one `STORAGE_KEYS` table as the single source of key names (checked by `storage-keys.test.ts`), and the `lib/storage.ts` functions take the store as a parameter (default `localStorage`). Gains: migrations, backup and restore become unit-testable with an in-memory store instead of only e2e; key names live in one place. `persist.ts` is unchanged (it mirrors `localStorage` underneath).
- **5.3 Interface Segregation: narrow props, no god context.** The easy wrong move is to put all of `Home`'s state into one big context. Do not. Screens take only what they use; the only contexts stay `LocaleContext`, `SessionFooterContext`, `PictureContext`. If prop chains get long in the session screens, add one small `SessionActionsContext` (actions only, stable functions) and nothing else.
- **5.4 SRP and OCP in translation.** Turn the `if` chain in `localizeText` into a table of `[pattern, render]` in `lib/localize.tsx` (it is half done already), so a new dynamic string is one line. Add a `useLocalized()` hook (or a `<Localized>` wrapper) so every component localises its output the same way, which closes trap 1.
- Not worth it here: class hierarchies, abstract factories or dependency-injection containers. This is a single-page React app; functions, hooks and plain modules are the right size of abstraction.

### Phase 6: CSS split, 2 PRs (+1 optional) - DONE 2026-12-22 (6.1 and 6.2)

**DONE 2026-12-22**, one PR, one commit (6.1 and 6.2 together: the formatted but unsplit file, 3,090 lines, would break the file-size ratchet in between). Every minified line over 200 characters was formatted, one rule per line and a long rule one declaration per line (whitespace only, checked by comparing both files with all whitespace removed; one hand-written rule spread over several lines was left as it was). Then the file was cut at its existing comment boundaries into 21 files in `app/styles/` (`01-base-theme.css` to `21-v27-v28b-result.css`, numbered in cascade order, the largest 296 lines; the comment-free base was cut at `.quiz-card`). Each file got a one-line header comment. Check: the built CSS, and even the whole `dist/index.html`, are byte-identical to the build before the phase. `globals.css` left `CEILING`. 6.3 (folding override blocks per feature) not done, as decided.


- **6.1 Format** the minified lines 1 to 128 of `globals.css` (whitespace only). Verify: the built CSS, minified, is identical to the Phase 0 copy.
- **6.2 Split by block, same order.** `app/styles/` with one file per block group, for example `base.css` (theme, layout), `v68-refresh.css`, `v7-v16-session.css`, `v17-v19-sort-deck.css`, `v20-mascot.css`, `v21-tutorial.css`, `v22-perch.css`, `v23-v24-rounds.css`, `v25-pictures.css`, `v26-desktop-gate.css`, `v27-v28b-result.css`. `globals.css` keeps the Tailwind imports and then imports these in today's order. Keep the `/* vNN */` comments so AGENTS.md references still work. Verify: identical built CSS, visual snapshots unchanged.
- **6.3 Optional, owner decides:** fold override blocks into per-feature files (session, sort deck, result, bank, ...) so one feature's styles are in one place. This changes rule order, so it needs the visual snapshots plus a look on the owner's phone. Can wait.

### Phase 7: `word-data.ts` split, 1 PR - DONE 2026-12-22

**DONE 2026-12-22.** As planned, plus `app/words/types.ts` (the word types, `TOPICS`, `CONJUGATION_PERSONS`), so the data files don't import from `index.ts`. Instead of a hash, everything `word-data.ts` exports was written out in full before and after the move and compared: identical, including order (699 words, 115 hints, 15 topics, 6 persons). That comparison was one-off and is not in the test suite, because a permanent hash would fail on every deliberate word change; `word-data.test.ts` keeps checking the rules. The build has the same size and differs only in where the hints table stands and two generated variable names.


- `app/words/source-words.ts` (raw list, exempt), `word-fixes.ts`, `topic-fixes.ts`, `split-words.ts`, `default-hints.ts`, and `app/words/index.ts` that assembles `GOETHE_WORDS`, `TOPICS`, `CONJUGATION_PERSONS`. `app/word-data.ts` stays as a one-line re-export so no import changes.
- Verify: a test written **before** the move that hashes `JSON.stringify(GOETHE_WORDS)` and `DEFAULT_HINTS`, must give the same hash after.

### Phase 8: docs - DONE 2026-12-22

**DONE 2026-12-22.** The AGENTS.md table had been updated in every phase, so this was a check: a script looked up every file path and code name AGENTS.md mentions. One name was stale (`DRILL_MODES`, gone since 5a). Five code comments still sent the reader to `page.tsx` or `globals.css` for things that moved (`ROUND_SIZE`, `WORD_PICTURES_ENABLED`, photo loading, `Result`, the mascot CSS): fixed. The finished plan files keep their old pointers; AGENTS.md says so.


- Rewrite the AGENTS.md "Files" table for the new layout (it still says `page.tsx` is "almost the whole app"), update every pointer to a moved name ("top of `app/page.tsx`", "`swipeHandlers` in `app/page.tsx`", "status-signature effect in `app/page.tsx`", CSS block pointers).
- `FEATURES.md`: no change (nothing user-visible).
- This plan: mark steps done, keep findings, like `TESTING_PLAN.md`.

## 5. Checklist for every step

1. Before: list the moved names and their old line ranges in the PR description.
2. `npm run typecheck`, `npm test`, `npm run build` pass.
3. `npm run test:e2e` passes (in the background, see "Testing"), visual snapshots unchanged, never updated.
4. `dist/index.html` size within about 1% of the baseline (a big jump means something got duplicated or lost tree-shaking).
5. No storage key, class name, `data-*` attribute or element order changed (grep the diff for removed class names and keys).
6. New component shows text: it calls `localizeNode` (or `useLocalized`), and `ukrainian.spec.ts` still passes.
7. `file-size.test.ts` ceiling lowered for the files that shrank.
8. AGENTS.md pointers updated in the same PR.
9. Steps 3.6, 3.7 and anything touching the session window: no deploy until the owner has run the manual iPhone checklist.

## 6. Deploy and rollback

Do not deploy after every PR. Deploy once per finished phase (0, 1+2, 3, 4, 5.x, 6, 7), so the owner checks the phone a few times, not 40. Rollback per AGENTS.md: re-run the last good **Deploy Wortly to GitHub Pages** run. Note the run number of the last deploy before each phase.

## 7. Size and expected result

**Result (2026-12-22):** `app/page.tsx` 5,497 to 282 lines; `app/word-data.ts` 6,781 to 2 (7 files in `app/words/`); `app/globals.css` 1,140 (3,090 once formatted) to an import list and 21 files. Two code files are still over 300 lines, `Perch.tsx` (352) and `Tutorial.tsx` (322): one job each, held by `CEILING`, to be split when next touched. Unit tests 83 to 156. The plan as written before the start:

About 40 small PRs. Pure moves (Phases 1, 2, 6, 7) are low risk. Phases 3 and 4 are medium (effect order, translation, DOM order), covered by e2e. Phase 5.1 is the largest single change and the biggest long-term gain. End state: `app/page.tsx` 5,497 to under 300 lines; no code file over 300 lines except the exempt data tables; drills, storage and translation each in their own folder with unit tests.

## 8. Owner decisions needed before starting

1. Approve the rule text (section 3) and the 300-line limit.
2. Delete the earlier copy of each duplicate `UI_UK` key (no visible change) so the type check can run in CI.
3. Run e2e in CI: yes or no.
4. One PR per step (about 40) or one PR per phase (about 10).
5. Phase 6.3 (merging CSS override blocks): now, later or never.
