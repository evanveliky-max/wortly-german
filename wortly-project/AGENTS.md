# AGENTS.md

Guide for any AI agent (or human) working on Wortly. Read it fully before changing code.

## Keep this file up to date

This file is part of the code. Update it **in the same change** whenever you:

- add, move or rename an important file, command, localStorage key or constant;
- learn something fragile or surprising (a bug cause, an iOS quirk, a trap);
- make a product decision the owner asked for (add it to "Decisions");
- add or change tests, build or deploy steps;
- add, remove or change a user-visible feature, screen, mode, drill, filter, setting or button (update `FEATURES.md` too, see below).

If a section is wrong, fix it. A stale AGENTS.md is worse than none. Mention in your report what you changed here.

## What Wortly is

A German A1 vocabulary trainer (about 699 built-in words, Goethe A1) with an English and Ukrainian UI. It runs fully in the browser; there is no backend. The owner uses it daily on an **iPhone in Chrome**, mainly from GitHub Pages, sometimes inside a Claude artifact.

## Stack

- Vite 8, React 19, TypeScript, Tailwind 4, shadcn/Radix UI components (`components/ui/`).
- `vite-plugin-singlefile`: the build is **one file**, `dist/index.html`, with all JS and CSS inlined.
- Vitest (unit) and Playwright (e2e), see "Testing". `npm run typecheck` (`tsc --noEmit`) is the only type check: Vite strips types without checking them, so a missing import after moving code is otherwise a runtime `ReferenceError`, not a build error.

## Files

| Path | What it is |
|---|---|
| `app/page.tsx` | The `Home` component (about 280 lines): the shared state, the hook calls in their fixed order, and the top-level screens (header, tabs, Practice layout with the trainer, Word bank tab, word dialog, intro and tour, Perch). It has no effects of its own; every effect lives in a hook in `hooks/`, called at the spot where it used to be (effect order matters, see "Splitting safely"). New behaviour goes into a hook, `lib/` module or component, never into `Home`. |
| `hooks/` | `Home`'s logic, one concern per file, moved verbatim. `use-stored-data` (first load `useLoadSavedData`, the save effects `usePersistData`; storage keys never change), `use-session-queue` (queue and pool, Refresh known's first fill, dropping untouched saved sessions when a status changes, the History log), `use-session-actions` (`resetSession`, `restartRefresh`, `chooseMode`, `selectTopic`, `chooseFocus`), `use-grading` (`check`, `advanceNow`, `skipNow`, `addLearningNow`), `use-answer-form` (all answer fields, article shake, `clearAnswers`), `use-rounds` (round scores `useRoundMarks`, `useSortCounts`), `use-swipe-deck` (Sort card swipe, the opening nudge, `cardExit` for Next and Skip), `use-word-editor` (Add / Edit word dialog state, `openEdit`, `openNew`, `save`), `use-word-bank-filters` (filters, list, Copy list), `use-tutorial-flow`, `use-word-lists` (all words with edits, topic words, counts, bank stats, the eligible pool), `use-word-status` (`changeWordStatus`, `moveCurrentWordTo`), `use-mascot` (streak, hop, `charRun` timer), `use-settings` (Animations, Wursti, `fx-off`), `use-keyboard` (`proxyRef`, `holdKeyboard`, the focus and blur effects) and `use-session-window` (viewport, scroll and touch lock, `?debug=1`). The last two are iOS-critical: the owner's iPhone checklist before deploy after any change. |
| `lib/rounds.ts` | `sessionRounds`: session progress and rounds of `ROUND_SIZE` (round break, start, number, count, progress). Pure, unit tested. |
| `components/word/`, `components/stats/`, `components/bank/`, `components/session/` | One component per file, moved from page.tsx. word: `WordTitle`, `SortWordBody`, `PluralSpeechButton`, `ConjugationSummary`, `PastSummary`, `ArticlePicker`, `WordStats`, `WordDialog` (Add / Edit word; takes the `useWordEditor` object). stats: `SessionSummary`, `SortCounts`, `SessionHistory`, `AccuracyChart`, `ActivityChart`. bank: `WordBankTab` (toolbar, stats, cards, Show more), `BankToolbar`, `BankStats`, `WordBankGrid`, `WordBankCard`, `AccuracyRangeFilter` (the tab and toolbar take the `useWordBankFilters` object). session: `SessionScreens` (the whole chain of what the trainer shows: Ready card, round break, question, end screens; one component on purpose, so React reuses the same DOM between these screens as before the split), `QuestionView` (session header and card deck; props in groups: `q`, `answers`, `outcome`, `actions`, `swipe`, `rounds`, `mascot`), `SessionHeader`, `Result` (the result card after Check), `SessionFooter` and `SessionFooterContext` (portal into the pinned footer). Each one that shows text calls `localizeNode` itself. |
| `components/app/`, `components/practice/`, `components/drills/` | app: `AppHeader` (brand, counts, Add word, the hidden backup input), `SettingsMenu`. practice: `CategoryPicker` (Practice and Word bank), `PracticeListPicker`, `ModePicker` (with `DRILL_MODES`, the drills menu). drills: one question body per drill (`MeaningQuestion`, `RecallQuestion`, `FormsQuestion`, `ConjugationQuestion`, `PastQuestion`, `SeparableQuestion`) and `SortCardBody` (Sort new words); each takes only the fields it shows. `question-views.tsx`: `QUESTION_VIEWS`, one render function per drill that maps the shared `DrillQuestionProps` onto the component (plain functions, not components, so DOM reuse is as before). |
| `lib/drills/` | The drill registry (Open/Closed). One file per drill (`meaning.ts` ... `separable.ts`) with its `DrillDefinition` (`types.ts`): menu name, note and icon, empty-list text, `eligible` (list filter of its own mode), `canShow` (otherwise the trainer shows Noun forms, as before), `needsArticle`, `grade`, result `chips` and `rows`, `speaksPlural`, `builtInHint`. `index.ts`: `DRILL_LIST` (menu order), `DRILLS`, `drillOf(mode)`, `shownDrill`, `drillContext`. Grading (`use-grading`), the result card (`checked-outcome`), the list filter (`use-word-lists`), the hint fallback, the empty-list text and the drills menu read it. **Adding a drill:** the `Drill` type, a definition file plus one line in `DRILL_LIST`, a question component plus one entry in `QUESTION_VIEWS`, `required()` in `lib/progress.ts` if Smart mix should use it, `UI_UK` strings. Not in the registry (still per-drill): the extra line on the result card (`Result.tsx`) and Refresh's Keep known rule. `drills.test.ts` runs every drill through the same contract. |
| `lib/current-question.ts`, `lib/checked-outcome.ts`, `lib/backup-file.ts` | `currentQuestion`: the question and what follows from it (drill shown, Smart mix and Refresh rotation, rows, Check ready, tip, hint, the next cards). `checkedOutcome`: what the result card shows after Check (answer parts right or wrong, rows, picked article, whether Move to known is offered). Both pure and unit tested (`question.test.ts`). `downloadBackup`, `importBackup` (Settings menu). |
| `app/types.ts`, `app/config.ts` | Shared types (`Mode`, `Drill`, `Status`, `ProgressItem`, `SessionScore` ...); constants: the rollback switches (see "Constants"), `SWIPE_COMMIT_PX`, `TEXT_MODES`, `WORD_BANK_BATCH`, `EMPTY_SESSION_SCORE`. |
| `lib/storage-keys.ts` | `STORAGE_KEYS`: every localStorage key by name (saved data in backup order, old formats, device-only keys, the photo prefix) and the `KeyValueStore` type. Code never writes a key as a literal; `DATA_KEYS`, `TUTORIAL_KEY`, `DESKTOP_OK_KEY` and `PICTURE_PREFIX` read from it. Values frozen by `storage-keys.test.ts`. |
| `lib/storage.ts`, `lib/session-keys.ts` | Saved data (every function takes the store, default `localStorage`): `parseStored`, `persistWithBackup` (keeps `<key>-backup`), `restoreProgress` (v3 to v4 migration, stat normalisation), `restoreCustom` (v2 migration), the session snapshot, queue, seed, score and history readers; session keys (`practiceSessionKey`, `orderSessionKey`, `scoreSessionKey`), `hash`/`seededHash`, order seeds (`orderSeedFor`, `renewOrderSeed`). Key formats are frozen by `storage.test.ts` and `session-keys.test.ts`. |
| `lib/progress.ts`, `lib/words.ts`, `lib/labels.ts` | Per-word progress (`required` drills, `state`, legacy status, answer counts, `answerAccuracy`, stats migrations); one-word helpers (`label`, `pluralText`, `conjugationText`, `genderClass`, `germanAnswerText`, `defaultHint`); English names of modes, lists, statuses and kinds (`sessionModeName`, `stateLabel`, `kinds` ...). |
| `lib/tips.ts`, `app/tips-data.ts` | Built-in memory tips (`articleTip`, `builtInTip`, `memoryTip`: a personal tip replaces the built-in one) and their data (false friends, word families, article rules, separable verbs). |
| `lib/meanings.ts`, `lib/uk-meanings.ts` | Meanings shown and accepted in English and Ukrainian (`meaningAnswer`, `meaningAnswerText`, `meaningForLocale`; `SAME_GERMAN`: words with the same German text accept each other's meaning); `UK_MEANINGS`, Ukrainian equivalents of the English meanings (several accepted answers separated by `|`, the first is shown). |
| `lib/localize.tsx`, `lib/speech.ts` | Ukrainian UI: `LocaleContext`, `localizeText` (exact strings via `UI_UK` plus patterns with numbers), `localizeNode` (see "Splitting safely" for its trap), `useLocalized()` (the translator for the current locale); strings with a changing part are one line each in `TEXT_PATTERNS` (and `NODE_PATTERNS` for text nodes), tried in order after the exact lookup; `playGerman`, `playWord`, `playPlural` (speech synthesis, de-DE). |
| `app/globals.css` | All styles. Newer rules are appended in versioned blocks (`/* v5 */` ... `/* v14 */`) that override older ones. |
| `app/word-data.ts`, `app/verb-forms.ts`, `app/separable-prompts.ts` | Vocabulary and grammar data. `DEFAULT_HINTS` (end of word-data.ts): built-in English and Ukrainian hints by word id for words whose English meaning matches or is close to another word's. Shown in the Hint box in Recall only; a personal hint (`wortly-hints-v1`) replaces it in every drill. An unchanged built-in hint is not saved as a personal one. A hint must never contain the German answer (unit tested). |
| `components/pixel-fx.tsx` | Pixel animations: `PixelArt`, `StreakFire`, `Char` (the sausage mascot: front view `FRONT` for idle, hop and win, side view `SIDE` for running; colours and animations in the CSS v20 block; was the pixel monkey), `Confetti`. |
| `lib/session-order.ts` | `nextSessionOrder` (order of a restarted list, never the same as the last one) and `seedCount`/`withSeedCount` (restart count kept in the order seed). Unit tested. |
| `lib/answers.ts` | Answer checking: `clean`, `matchesGerman`, `matchesMeaning`, `matchesPlural`, `matchesConjugation`, `ENGLISH_EQUIVALENTS`. Pure functions, unit tested. `clean` turns curly apostrophes and quotes into straight ones: iPhone smart punctuation types `doctor’s`, the data has `doctor's`. |
| `lib/locale.ts`, `lib/backup.ts` | `browserLocale`; backup format (`DATA_KEYS`, `isBackupPayload`, `createBackupPayload`). Unit tested. |
| `lib/tutorial.ts` | Intro and tour: `wortly-tutorial-v1` state (`readTutorialState`, `writeTutorialState`, `tutorialEntry`), the 13 `TOUR_STEPS` (target = a `data-tour` attribute in a component, pose, title, text, which tab/mode to show), `TUTORIAL_UI_STRINGS`. Unit tested. |
| `components/tutorial/` | `Tutorial.tsx`: `IntroScreen` and `TourOverlay` (spotlight, placement below or above the target, scroll, focus, keys). `TutorialMascot.tsx`: Wursti poses from `poses/<pose>.svg` (picked up automatically, drawn with `<img>`, pixelated; an optional `<pose>-2.svg` is a second frame; missing pose falls back to a close one, then to `Char`). The 10 tour poses (wave, talk, card, point, point-up, point-down, think, read, thumbs-up, celebrate) and the 5 perch poses (crouch, jump, sit, sit-2, sit-look; seat line on canvas row 39) are 48x48 pixel art made from the `FRONT` sprite, feet on row 42; render them at multiples of 48 px (96, 144) so pixels stay even. Styles: CSS block `v21`. Plan and pose spec: `TUTORIAL_PLAN.md`. |
| `components/perch/Perch.tsx`, `lib/perch.ts` | Wursti perch: outside a session he jumps onto the tapped (or keyboard-focused) element and sits on its top edge. `lib/perch.ts`: pure geometry (seat line = pose canvas row 39, body centre column 22, free-spot probes, jump arc), unit tested. `Perch.tsx`: listeners, free-spot check (`elementFromPoint`: no text, icons, fields or pinned bar under his body), page-absolute layer (no JS per scroll; `position: fixed` only on sticky/fixed elements), home spots `[data-perch-home]` (start card, empty state, bank toolbar). Position and visibility are written to the DOM directly; React only renders the pose. Styles: CSS block `v22`. Plan: `PERCH_PLAN.md`. Traps: menus that open on pointer down (word status, Settings) make the click land on `<html>`, so the pointer-down element is used; some controls are drawn anew on tap (the Refresh known tab), so the element under the tap point is looked up again; the seat is clamped into the screen only after the visibility check; in tests wait for the jump to start before waiting for the landing (`landed()` in `perch.spec.ts`). |
| `app/word-emoji.ts`, `components/word-picture.tsx`, `lib/picture.ts` | Word pictures (plan and decisions: `IMAGES_PLAN.md`). `WORD_EMOJI`: built-in word id to one emoji (572 words; abstract words left out on purpose; unit test checks ids, one emoji each and the count). `WordPicture`: own photo first, then emoji, else nothing; `PictureContext` holds the photos (null = pictures off). `lib/picture.ts`: photo keys `wortly-img-v1-<wordId>`, `readPictures`, `pictureFileProblem` (photos only, SVG refused), `photoToDataUrl` (canvas, max 256 px, WebP or JPEG). Shown on the Sort card, big on the result card after Check, on Word bank cards and in the word dialog (Photo field). Styles: CSS blocks `v25` and `v27`. |
| `lib/desktop-gate.ts`, `components/desktop-gate.tsx` | Desktop gate, checked in `main.tsx` before anything loads: on `*.github.io` only, a computer (no coarse pointer, no touch points, no mobile user agent) gets "Wortly is made for phones" with Wursti, a QR code of the page URL (`qrcode-generator`) and the link, instead of the app. Never gated: phones, tablets (an iPad in desktop mode has touch points), touch laptops, the Claude artifact, localhost. Escape hatch `?desktop=1` (saved as `wortly-desktop-ok-v1` = "1", not in `DATA_KEYS`), `?desktop=0` removes it. Texts EN/UK in `DESKTOP_GATE_STRINGS`. Tests set `window.__wortlyGateHost` to pretend to be on github.io. Styles: CSS block `v26`. |
| `tools/gen-wursti-poses.py` | Generates the Wursti pose SVGs from the `FRONT` sprite (`tools/front.json`). Edit the script and rerun it instead of hand-editing the SVGs. |
| `lib/i18n.ts` | `UI_UK`, the Ukrainian interface strings (moved unchanged from page.tsx). No duplicate keys (63 earlier copies removed 2026-12-21, keeping the later value that already won, so nothing on screen changed; `tsc` and `i18n.test.ts` now fail on a duplicate). |
| `tests/unit/`, `tests/e2e/` | Vitest unit tests and Playwright regression tests (see "Testing"). |
| `persist.ts` | Mirrors `wortly-*` localStorage keys to the Claude artifact database when running inside Claude. |
| `index.html`, `main.tsx` | Entry. The viewport meta includes `interactive-widget=resizes-content`. Keep it. |
| `README.md` | Deploy and run instructions for humans. |
| `REFACTOR_PLAN.md` | Plan and progress of the split into small files (rule 10) and the SOLID changes. Mark steps done there. |
| `FEATURES.md` | Product feature guide: every screen, mode, drill, filter and setting, as the user sees it. **Keep it up to date with every user-visible change** (same change, same commit). |

## Commands

```bash
npm install          # once
npx vite             # dev server
npx vite build       # production build -> dist/index.html (single file)
npm run typecheck    # tsc --noEmit, must pass (CI and Deploy run it)
```

Deploy (GitHub Pages, site under `evanveliky-max.github.io`, served from this repo `evanveliky-max/wortly-german`): merge to `main`, then run the manual workflow **Deploy Wortly to GitHub Pages** (`.github/workflows/deploy.yml`, `workflow_dispatch` on `main`; from the API: `POST repos/evanveliky-max/wortly-german/actions/workflows/deploy.yml/dispatches` with `ref=main`). It runs the unit tests, builds and publishes `wortly-project/dist`. There is no `index.html` to copy; a stale hand-uploaded one at the repo root was removed on 2026-12-21. Rollback: in the Actions tab, re-run an older successful Deploy run (a re-run uses that run's commit). For the Claude artifact, `dist/index.html` is published as `index.html`.

## Working rules (from the owner, non-negotiable)

1. **Stay in scope.** Change only what the task asks for. Before editing, list which areas the change touches (for example "session header, char, CSS v15 block"). Do not "improve" unrelated parts. Unrequested side effects have broken things before.
2. **Never guess about device behaviour.** If a bug depends on the phone (keyboard, scrolling, jumping), ask for facts first: screenshot or screen recording, device, browser, and whether it is GitHub Pages or claude.ai. Do not ship speculative fixes.
3. **Plan before code when asked.** If the owner asks "what do you think?" or for a plan, answer with an opinion and a plan, then wait for approval.
4. **No new Settings toggles** unless explicitly requested. Reversibility is done with code constants and rollback copies, not UI switches.
5. **Say what you could not verify.** Headless Chromium cannot reproduce the iOS keyboard. Say so instead of claiming a fix works on iPhone.
6. **Every new UI string needs a Ukrainian translation** (add it to `UI_UK`).
7. Know the rollback before shipping a risky change: the last good Deploy run (see "Commands").
8. Do not use em dashes in messages to the owner.
9. **Animations must not distract from learning.** See "Mascot animation rules" below. Any new or changed animation follows them.
10. **One job per file (SRP).** A file has one reason to change. Components, hooks and `lib/` modules stay under **300 lines**; `app/page.tsx` only wires hooks and screens together. Pure data tables (word lists, translations, emoji, tips data) are exempt. When a change would push a file over the limit or give it a second job, split first, in its own commit, with no behaviour change, then make the change. New behaviour goes into a new module, never into `page.tsx`. `tests/unit/file-size.test.ts` enforces this with a ratchet: files already over the limit (`CEILING`) may only shrink, and their ceiling is lowered in the same change. Before splitting, read "Splitting safely".

## Splitting safely (traps when moving code between files)

- **Moves first, changes later.** A split commit only cuts, pastes, exports and imports. No renames, no logic edits, no "while I am here". Behaviour changes go in a separate commit.
- **Translation does not cross component borders.** `localizeNode` (Ukrainian UI) rewrites only the JSX tree it is given; it cannot see what a child component renders. Every component that shows text translates its own output: `const localize = useLocalized(); return localize(<... />);` (or `localizeNode(..., locale)` when it needs the locale for something else too). Forgetting it shows English in the Ukrainian UI, and `ukrainian.spec.ts` covers only the main screens.
- **Effect order.** React runs a component's effects in declaration order, and a child's effects before its parent's. Moving effects into custom hooks called at the same place keeps the order; moving an effect into a child component changes it. Effects that depend on `ready` or on each other (load then persist, status signature, queue rebuild) stay in `Home`, through hooks.
- **DOM order and class names are API.** Tests and CSS rely on them (`.sort-deck > .practice-card.swipeable`, deck cards after the top card, `[data-tour]`, `[data-perch-home]`, `[data-result]`). An extracted component renders the same elements in the same order: no extra wrapper elements.
- **Component boundaries change DOM reuse.** React reuses a DOM element when the same type sits at the same place; two different components never share one. That is why `SessionScreens` holds the whole screen chain in one component. Before splitting a ternary into components, check which branches can follow each other.
- **Prop names `title`, `label`, `placeholder`, `aria-label` and `children` are translated** by the parent's `localizeNode` before a component sees them. Do not use them for data props.
- **`SessionFooter` is a portal** into the pinned footer; its buttons are not inside `[data-result]`. Keep `SessionFooterContext` provided where it is.
- **CSS order is behaviour.** Later blocks override earlier ones; a CSS split imports the pieces in exactly the current order.
- **Storage keys never change** in a split: same key, same shape, written at the same moment.
- **Rollback constants stay together** in one file (see "Constants").
- **Never `--update-snapshots`** to make a split pass: a changed screenshot means the split is wrong.
- **iOS code** (session window, keyboard holding, touch lock) is moved verbatim and needs the owner's manual iPhone checklist before the next deploy.
- **Check every split:** `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` (snapshots unchanged), `dist/index.html` about the same size, AGENTS.md pointers to moved names updated.

## How the practice session works (fragile, read before touching)

- **Session window:** when a session is open, `.trainer` gets `session-window` (position fixed, height `var(--vvh)`, top `var(--vvt)` from `visualViewport`). `<html>` gets `session-lock` (page scroll locked). The viewport effect also follows the keyboard every frame for about 0.7 s after focus changes.
- **Compact mode:** `<html>` gets `session-short` on phones (`COMPACT_ON_PHONES`) or when the visible height is small.
- **Inline actions:** text-input modes (`TEXT_MODES`: meaning, recall, forms, conjugation, past, separable) render Check/Skip directly under the inputs (`.session-inline`). Tap-only modes (sort new words, reveal) use the pinned `SessionFooter`.
- **Sort new words card:** no reveal step. The card shows the German word (`WordTitle`), the meaning, plural or conjugation, example and tip at once (`.sort-card`, CSS `v18`). Footer buttons are Skip (left) and Add to learning (right), the same sides as the swipe. The session shows a deck (`.sort-deck`, CSS `v19`): the top card is `.practice-card.swipeable`; under it `.deck-next` (the next word, same `SortWordBody`, `inert`) and a blank `.deck-third`. They also carry `.practice-card` so all card styles match, and they come **after** the top card in the DOM so `querySelector(".session-window .practice-card")` still returns the top card (in tests use `.sort-deck > .practice-card.swipeable`). `--p` (0..1) on the deck moves them up while dragging. `flyCard` is shared by swipe and buttons; it swaps cards with `flushSync` so the grown next card and the new top card meet in one frame. A quick flick also counts. No streak fire in this mode and no coloured border while dragging (owner's request). On opening, the top card nudges right then left once (`swipe-demo`, `swipeDemoFor`); Animations off turns it off.
- **Header:** `.session-header` sits outside the scrolling `.practice-card`: X, progress bar with the char, streak fire, counter, "..." menu. Do not move it back into the card (that caused clipping and misalignment).
- **Keyboard holding:** a hidden `.kbd-proxy` input keeps the iOS keyboard open between questions (`AUTO_KEYBOARD`). Taps on article, haben/sein and speaker buttons (`ANSWER_BUTTONS`: `.speak-in-word`, `.plural-speech-button`, `.conjugation-speech-button`) are prevented from stealing focus (speaker: owner, 2026-12-19). On the complete screen the keyboard is closed on purpose.
- **Touch lock:** document `touchmove` handlers block page scrolling under the window and allow scrolling only inside the card. If scrolling breaks on iPhone, check here first.
- **Sort new words swipe:** the card (`.practice-card.swipeable`, learn mode only) is dragged with pointer events (`swipeHandlers` in `hooks/use-swipe-deck.ts`): right = Add to learning, left = Skip, drag past `SWIPE_COMMIT_PX` (90) to commit, otherwise it snaps back. `touch-action: pan-y` keeps vertical scrolling. While dragging, `.swiping` turns off the card's `card-in` animation (an animation would override the inline transform). The buttons stay as the fallback. Styles: CSS block `v17`.
- **New session = new order (Sort new words):** pressing "Start session" with 0 answered calls `resetSession()` (fresh seed in `wortly-order-seeds-v1`). "Continue" (some answered) keeps the saved order. Other modes are not reshuffled this way (`resetSession` drops the priority sort).
- **Result:** after Check the question (fields, article picker, Correct lines) is replaced by `Result` (branch `checked && result` before the per-mode branches; owner, 2026-12-19: the old result was too cluttered). `[data-result].result-wrap` holds a plain centred `.result-card` (picture, `WordTitle` with speaker, meaning, the drilled form: plural in Noun forms, Perfekt form, separable sentence; no verdict text, no coloured border, no tip), then the answer as `.result-chip` tags, green tick or red cross (`checkedAnswers`, built per mode; the picked article `checkedArticle` is the first tag), or for Conjugation and Past of sein / haben `.result-row` rows per person (`checkedRows`: correct form, then a tick or the wrong answer), and then the actions in `SessionFooter`, so the buttons sit low where a thumb reaches them. After Check the card scrolls to the top of the result, or, when card and buttons do not fit, so that the buttons are in view. The per-mode `checked && ...` corrections inside the question branches are no longer reached. The keyboard is closed when the result shows (effect on `checked && result`; owner, 2026-12-19) and the actions always go to the pinned footer, also in the text modes: `inlineActions` is false while a result is shown, so `.session-inline` is off and the footer holds the buttons. Next calls `holdKeyboard()` in the tap, which brings the keyboard back for the next question. The footer element is always mounted in a session (empty = height 0). Footer button look (CSS `v28b`): outline buttons (Move to known, Add to practice, Keep known) in a row, the big lime **Next** full width on top, the outline buttons under it (owner, 2026-12-19: Next as the bottom button was tried and put back on top). Trap: `SessionFooter` is a portal, so the buttons are not inside `[data-result]`; style them with `.session-footer .result-actions`, not `[data-result] .result-actions`. CSS `v27`, `v28`, `v28b`.
- **Practice this list again / Reset session** call `resetSession()`: fresh shuffle, then `nextSessionOrder` (`lib/session-order.ts`, unit tested) against the previous `sessionIds`: words of the previous first round go last, the other rounds move up, words not in the previous list come first, and no word keeps its old position (owner, 2026-12-20: two resets both opened with the same word). The order seed now ends in `~<count>` (restarts of that list; old seeds without it count as 0, same key `wortly-order-seeds-v1`); Smart mix picks a word's drill as `(hash(id) + seedCount(orderSeed)) % open drills`, so each restart moves to the next drill instead of a random one. Refresh known keeps its own `restartRefresh` (exercise already rotates with `refreshRound`).
- **Refresh known** has its own code path (`refreshIds`, `refreshTotal`, saved snapshots). Always test it separately from the other modes.
- **Progress and char:** the header bar and char show the current round (`roundProgress`, `roundCompleted / roundTotal`); with one round that is the whole list. The start card keeps the overall progress. The char is only drawn when Animations is on (`{animations && ...}` around `.char-slot`).
- **Rounds (every mode):** `ROUND_SIZE` (15) words per round, derived from `sessionCompleted` (Refresh: `refreshTotal - queue.length`). After each full round, `.round-break` (CSS `v23`) replaces the header and card: Sort shows `SortCounts` pills from the round's slice of `sessionDone` (word no longer "new" = added, else skipped); other modes show the usual `SessionSummary` tiles for the round's score; **Next round** / **Done**. Round scores: the cumulative `sessionScore` at each round end is saved inside `wortly-session-scores-v1` under `"<scoreSessionKey>|<orderSeed>|round:<n>"` (written when the break shows; a new run of the list has a new seed, and marks of the same list with another seed are pruned). Round n = mark n minus mark n-1; a missing mark (a session started before rounds) gives no round stats. The complete screen is unchanged: overall stats only (`SessionSummary` of the whole session). Owner, 2026-12-19: a last-round block plus an all-rounds block was too cluttered, and a table was not wanted either; keep the end screen as it is. The break blurs the keyboard; Next round calls `holdKeyboard()` in the tap and an effect puts focus back in the first field. `roundAck` (React state only) is the sorted count at which the break was dismissed; `openSession()` and `resetSession()` set it, so Continue after closing on a break goes straight to the next round. Lists of 15 or fewer have no rounds. The last round ends on the normal complete screen.
- **Debug panel:** open the app with `?debug=1` to see live viewport, header, card scroll and touch-lock numbers. Use it to collect facts from the owner's phone.

## Mascot animation rules (from the owner)

The sausage (`Char` in `components/pixel-fx.tsx`, CSS block `v20`) must never pull attention away from the word.

- **Still by default.** When nothing happens, the mascot does not move at all: no idle bobbing, blinking or waving.
- **Every movement answers a user action**, and the movement matches the action:
  - word answered and the bar moves: **run** (side view, legs swing) for about 0.9 s (`charRun` timer in `hooks/use-mascot.ts`);
  - perfect answer: **hop** with three short waves (front view, about 1 s, `cheer` counter);
  - session complete: **win** (a few jumps, waves and hat bobs, about 3 s), then still.
- **Short and finite.** No `infinite` animation that can keep running while the user reads or types. A looping keyframe is fine only on a state that ends by itself (run ends with the timer).
- **Small.** Movements are a few sprite pixels; nothing flashes, grows or changes colour.
- **Animations off** (Settings or reduced motion) stops all of it (`html.fx-off .char *`), and the header mascot is not drawn at all.
- **Tutorial (Wursti):** one jump (`tut-hop`, 0.5 s), a bubble pop and a short pose move (wave and celebrate swap two frames 3-4 times, pointing nudges, think tilts, read bobs, thumbs-up pops; all finite, 3 repeats or fewer) each time the user taps Next/Back, then still. No typewriter text. Animations off: no jump, pop or slide.
- **Perch (Wursti on the page, outside sessions):** each tap or keyboard focus on an eligible element: crouch, one jump in an arc (320-420 ms, at most 60 px high), land, two leg kicks (`sit`/`sit-2`), then still; about 1 s in total, nothing loops. A tap on the element he sits on: one short kick only. No reaction to typing or scrolling. The jump across the screen is an **exception to "Small" approved by the owner (2026-12-18)**, outside sessions only. Animations off or "Wursti jumps around" off: not drawn, no listeners.
- Check new effects against these rules before shipping; if a request conflicts with them, ask the owner.

## Constants (one-line rollback switches, `app/config.ts`)

- `COMPACT_ON_PHONES = true`: always use the compact session layout on phones.
- `AUTO_KEYBOARD = true`: keep the keyboard open between questions.
- `PERCH_ENABLED = true`: Wursti sits on the tapped element outside sessions (`false` removes him from the page).
- `ROUND_SIZE = 15`: rounds in every session (`Infinity` goes back to one long list).
- `WORD_PICTURES_ENABLED = true`: emoji and own photos (`false` hides all pictures; saved photos are kept).

## Data and persistence

- All user data lives in localStorage under `wortly-*` keys (progress `wortly-progress-v4`, custom words `wortly-custom-v3`, sessions, queues, hints, locale, animations `wortly-fx-v1`, tutorial seen `wortly-tutorial-v1`, and more). Inside Claude, `persist.ts` mirrors them to the artifact database.
- **Never rename or reshape a key without a migration.** Users would lose progress. Key names live in `STORAGE_KEYS` (`lib/storage-keys.ts`); a new key is added there, never written as a literal.
- Backup download and Restore must keep working (`createBackupPayload`, `isBackupPayload`).
- **Own photos** (`wortly-img-v1-<wordId>`, one key per photo, a WebP or JPEG data URL of at most 256 px, about 10 to 40 KB). One key each because `persist.ts` skips values of 240 000 characters or more and localStorage holds about 5 MB. They are not in `DATA_KEYS` (a fixed list): `createBackupPayload` adds every key with the prefix, Restore adds or replaces photos from the backup and never deletes one, and the pre-restore safety copy (`wortly-pre-import-backup-v1`) leaves photos out. Written only on Save; a full storage shows a toast and saves the word without the photo. Stored values are only used if they are raster data URLs (`isPictureValue`); never render a user file as inline SVG.
- `wortly-tutorial-v1` is deliberately not in `DATA_KEYS` (like locale and Animations): restoring a backup does not replay the tour. Bump `TUTORIAL_VERSION` only to show the intro again to everyone.

## Testing

All six phases of `TESTING_PLAN.md` are done (the plan file keeps the history and findings).

```bash
npm run typecheck   # tsc --noEmit
npm test            # unit tests (Vitest): 156 tests, about 2 seconds
npm run test:e2e    # Playwright regression: 98 tests, about 6 minutes
npm run test:all    # typecheck, unit and e2e
```

**What each layer covers**

| Layer | Files | Covers |
| --- | --- | --- |
| Unit | `tests/unit/answers.test.ts`, `locale.test.ts`, `backup.test.ts`, `session-order.test.ts`, `storage.test.ts`, `session-keys.test.ts`, `progress.test.ts`, `tips.test.ts`, `meanings.test.ts`, `localize.test.ts`, `rounds.test.ts`, `question.test.ts`, `drills.test.ts` | answer checking, language detection, backup file validation, restarted list order; saved data (backup copies, v3 progress and v2 custom-word migrations, broken JSON, history filter), frozen session key formats and hashes, order seeds, status and accuracy, memory tips, meanings (die Bank), Ukrainian text patterns, round numbers and breaks, the current question and the result card's content, the drill registry (every drill through one contract: right answers full marks, empty answers zero; plus the old per-drill rules), migrations and backup on an in-memory store, and the `localizeNode` child-component trap (current behaviour; "owner to decide" lines may be unintended, change only with the owner's OK). `memory-storage.ts`: in-memory `localStorage` for these tests. |
| Data safety | `tests/unit/word-data.test.ts`, `storage-keys.test.ts` | 699 words (update the count on purpose), articles, verb forms; split words (Bank, sein, morgen/der Morgen) and no meaning ending in "…"; every word in a real category, Modal verbs only modal verbs; built-in hints (each has a word, EN and UK text, never the answer; every word whose English meaning is shared has one); frozen list of saved `wortly-*` keys and the whole `STORAGE_KEYS` table (if it fails: migration first, then update the list) |
| Translations | `tests/unit/i18n.test.ts` | `UI_UK` has no duplicate keys and no empty, untranslated or non-Cyrillic values (allow-list inside) |
| File size | `tests/unit/file-size.test.ts` | rule 10: code files under 300 lines; files in `CEILING` only shrink and their ceiling follows (data files in `EXEMPT`) |
| Regression | `tests/e2e/layout`, `articles`, `session`, `progress`, `swipe`, `rounds`, `status-change`, `result-bottom`, `speaker-focus`, `practice-again`, `accessibility-and-fx` | Check/Next visible in all six typing modes at 332 and 700 px, header on one line, article picker and shake, complete screen rules, Skip word, resume after reload, progress and char, rounds (Sort: break summary, Next round, Done then Continue, small topic is one round, end screen; drill: round stats, focus after Next round, overall stats only at the end; Refresh: round 2 stats exclude round 1, also after a reload), status changes (a session not started is rebuilt, a started one keeps its words; Add to practice only for Known words), Practice this list again never repeats the last order and Smart mix moves to another drill, Animations off, small UI fixes |
| Tutorial | `tests/unit/tutorial.test.ts`, `tests/e2e/tutorial.spec.ts` | saved state, steps translated; intro, skip, existing user, full tour at 332 and 700 px (target lit, bubble on screen and not covering it, focus), Back/keys/Skip restore, replay from Settings, Animations off, Ukrainian. `fixtures.ts` marks the tutorial as seen for every other test; `test.use({ freshUser: true })` keeps the intro. |
| Perch | `tests/unit/perch.test.ts`, `tests/e2e/perch.spec.ts` | seat line and side maths, probes, jump arc; home spot at load (still), jump onto a mode with no text under his body, never blocks taps, kick on a second tap and nothing loops, hidden in a session and back after, follows page scroll (2 px tolerance: CI lands up to 1.3 px off), drop-in on the Word bank home after a tab switch, Animations off (Settings, saved, reduced motion), own Settings item (off, saved over reload, back on; greyed with Animations off), hidden during the intro, keyboard Tab focus and a tab on desktop, hidden when scrolled out of a sideways strip (the test builds the strip; today's layout has none). |
| Pictures | `tests/unit/word-pictures.test.ts`, `tests/e2e/pictures.spec.ts` | every emoji id is a real word, one emoji each, count; photo keys, stored values (raster data URLs only), file check (SVG refused, size), scaling; emoji on the Word bank and Sort card, none on a drill question before Check and shown in the result, add/show/reload/remove an own photo, photo replaces the emoji, Close without Save keeps nothing, SVG refused and not run, backup includes photos and Restore brings them back (safety copy without photos) |
| Desktop gate | `tests/unit/desktop-gate.test.ts`, `tests/e2e/desktop-gate.spec.ts` | computer on GitHub Pages gated; phones, iPad desktop mode, Android, Claude, localhost not; `?desktop=1` remembered, `?desktop=0` undoes it; texts in both languages; QR code and link shown, app not rendered |
| Data in the browser | `tests/e2e/backup.spec.ts` | backup download, wipe, restore round trip, invalid file, v3 to v4 migration |
| Ukrainian | `tests/e2e/ukrainian.spec.ts` | no English labels on the main screens and in a session |
| Visual | `tests/e2e/visual.spec.ts` | 5 screenshots in `tests/e2e/visual.spec.ts-snapshots/` (Linux + system Chrome, Animations off, shuffle fixed by a test-only stub). **Never run `--update-snapshots` without the owner's OK.** Trap: Wursti's 5x sprite sits on half pixels, so his edges can come out one pixel different depending on Chrome's paint history, with identical DOM and layout (force a re-layout with `display: none` and back to compare fairly). "complete screen" was re-shot for this reason in Phase 4 (owner's OK, see `REFACTOR_PLAN.md`). |

**Owner to decide (behaviour recorded, not changed)**

- With Animations off, the red wrong-answer field shake (`.answer-input.wrong`) and the session window's opening slide (`sw-open`) still run.
- Typing "die" before a plural counts as wrong; a double space inside a phrase counts as wrong.
- A word without a plural: an empty plural answer matches (Check is disabled when empty, so unreachable).
- A Russian browser gets the Ukrainian interface.
- 7 `UI_UK` values with leading or trailing spaces. (Duplicate keys: removed 2026-12-21 with the owner's OK, keeping the later value that already won.)
- v3 migration ignores a `known` flag (status is inferred from passed modes and last result).
- After a restore the app adds missing counters to each item on first load.
- Spare entry "treffen" in `IRREGULAR_PRESENT`; 21 verb-kind entries without a past form (recorded in `word-data.test.ts`).

**Rules**

- **All tests must pass before shipping** (build, `npm run typecheck`, `npm test`, `npm run test:e2e`). CI runs typecheck, unit tests and build, plus the e2e suite in a separate job with `--ignore-snapshots` (the runner's fonts differ from the sandbox where the snapshots were made, so visual comparisons only run locally). A failing test is triaged as test bug or app bug; app bugs are reported to the owner, not silently fixed.
- A full e2e run exceeds a single shell call's time limit: run it in the background (`nohup ... > log &`) and poll the log. Check `pgrep -fa "playwright test|vite preview"` first and kill leftovers.
- The suite uses the system Chrome (`/usr/bin/google-chrome`); the sandbox cannot download Playwright browsers.
- Helpers are in `tests/e2e/helpers.ts`; `fixtures.ts` fails any test on an uncaught page error and makes toasts click-through (under touch emulation they never auto-dismiss and block taps).
- Timing traps the tests already handle: the counter updates about 150 ms after Next; the card smooth-scrolls after Check (`waitForScrollEnd`); saved progress needs about 0.5 s before a reload; Past tense needs haben/sein before Check.

### Manual iPhone checklist (cannot be automated)

- Keyboard opens on session start and stays open between questions.
- No jump and no page header visible when the keyboard opens or closes.
- Check and Next reachable with the keyboard open; the card scrolls.
- Tapping an article does not close the keyboard.
- Keyboard closes on the complete screen.
- Pictures: Choose photo offers Photo Library, Take Photo and Files; a camera photo (HEIC) saves and shows; emoji look right on the Sort card and in the result; Check and Next still reachable with the keyboard open.
- Perch: tap tabs, modes, the category picker and word statuses: Wursti lands on the right element; momentum scrolling moves him with it (no lag); the address bar hiding or showing does not shift him; the bank search field opens the keyboard and he stays on the field.

## Definition of done

1. `npx vite build` and `npm run typecheck` succeed.
2. `npm run test:all` passes (layout tests cover 332 px and 700 px window heights).
3. Only the requested areas changed.
4. `FEATURES.md` matches the app if anything user-visible changed.
5. The report says what was verified, what was not, and what changed in this file and in `FEATURES.md`.

## Decisions (do not undo without asking)

- Session is a plain full-screen view, not a card.
- Restarting a list (Practice this list again, Reset session) never repeats the previous session: no word at its old place, first round moves to the end, Smart mix rotates each word's drill (owner, 2026-12-20).
- Speaker icon sits inside the word pill; the hint box is light grey.
- No "points" labels in the UI (scoring stays internal).
- After Check the result is one word card with the buttons below it, low on the screen (owner, 2026-12-19; before: Next at the top of the result, under the verdict).
- "Skip word" is a small grey underlined link next to Check.
- Check without an article (Recall, Noun forms) shakes the article picker instead of checking; Check stays tappable.
- Chosen article: border in its colour plus a small tick. After checking, the picked article is a tag in the result card: green with a tick if right, red with a cross if wrong (owner, 2026-12-19: the three article boxes in the result looked cluttered).
- Complete screen: no Smart mix button; it only appears inside the session. Outside, the start card shows "Session complete" with "Start session" in every mode, Refresh known included (owner, 2026-12-21; same action as before: `resetSession()`, or `restartRefresh()` in Refresh). "Practice this list again" stays only on the end-of-session stats screen of the drills; Sort new words' end screen says "Start session" too. Refresh's own end screen keeps "Refresh again".
- Animations are on by default (off with reduced motion or the Settings "Animations" item).
- Sort new words: German word and details shown at once (no Reveal button); buttons Skip left, Add to learning right; swipe right adds to learning, swipe left skips; every new session (nothing answered yet) is shuffled again.
- No German keyboard forcing: `lang="de"` on inputs was tried and reverted.
- Mascot is a pixel sausage in lederhosen (replaced the monkey); it is still when idle and only moves in response to actions (see "Mascot animation rules").
- Perch has its own Settings item "Wursti jumps around" (owner's request, 2026-12-18; key `wortly-perch-v1` "on"/"off", default on, not in `DATA_KEYS` like `wortly-fx-v1`); Animations off still hides him and greys the item. Earlier rule "no new Settings toggles" was waived for this one.
- Perch (2026-12-18, owner's defaults): Wursti follows taps as well as keyboard focus (iPhone does not focus buttons on tap); the jump is allowed as an exception to "Small", outside sessions only; before the first tap he sits on the start card; a tap on his own element gives a short kick; Practice and Word bank tabs. Off with Animations; no Settings switch, rollback constant `PERCH_ENABLED`.
- Built-in hints for words with the same or a close English meaning (owner, 2026-12-19): they use the existing Hint box, show in Recall only, and a personal hint replaces them. Test: `tests/e2e/hints.spec.ts`.
- One meaning per word (owner, 2026-12-19): die Bank is split into bank (Banken) and bench (Bänke, `goethe-noun-bank-bench`); sein into the verb "to be" (keeps id `goethe-other-sein` and its progress, now kind verb) and "his" (`goethe-other-sein-his`). Split entries live in `SPLIT_WORDS` in word-data.ts. Also der Morgen (morning, `goethe-noun-morgen-morning`, owner 2026-12-21) next to morgen (tomorrow): "morning" typed for morgen was marked wrong with no way to learn the noun; the tomorrow example now shows a lowercase morgen mid-sentence.
- Topics by meaning (owner, 2026-12-19): the source list's topics often followed the example sentence, so 342 words were moved (`TOPIC_FIXES` in word-data.ts, by id). Topic only filters lists; progress and saved sessions use ids. Unit tests check every word has a real category and Modal verbs holds only the seven modal verbs (their kind comes from that topic). Meaning mode accepts the meaning of any built-in word with the same German text and article (`meaningAnswer` in `lib/meanings.ts`). Verb forms (`IRREGULAR_PRESENT`, past of sein) are only given to verbs.
- Sort new words in rounds of 15 (owner, 2026-12-19; earlier rounds of 20 had been removed). Topic buttons on the Sort start card were tried and rejected by the owner the same day: the Category picker stays the only topic control. Rounds of 15 in Smart mix, drills and Refresh known too, with each round's stats on its break screen and the usual overall stats at the end (owner, 2026-12-19).
- Word pictures (owner, 2026-12-19): emoji characters for built-in words (svgrepo SVGs, image links and SVG upload were considered and dropped), own photos in Add/Edit word (photos only), an own photo replaces the emoji. Pictures show on the Sort card, after Check, in the Word bank and the dialog; never on a drill question before Check (it could give the answer away). No Settings switch, rollback constant `WORD_PICTURES_ENABLED`. Test: `tests/e2e/pictures.spec.ts`.
- Desktop gate (owner, 2026-12-19): computers on the GitHub Pages site see a "made for phones" screen with a QR code; the Claude artifact is not gated; secret way in for the owner: `?desktop=1`.
- Result buttons (owner, 2026-12-19, changed later the same day): a Learning word always gets **Move to known** and **Add to practice** after Check, right or wrong; a Known word gets Add to practice after a wrong answer; a Needs practice word gets neither (Move to known only after a perfect answer on its last drill).
- Fresh sessions follow status changes (owner, 2026-12-19): whenever any word's status changes, every saved session with nothing answered yet (Sort, practice and Refresh queues) is dropped and built again from the current list (status-signature effect, `useStaleSessionCleanup` in `hooks/use-session-queue.ts`). Sessions with answers keep their saved list; the list on screen in an open session is never reset.
- Mascot name: **Wursti**. Intro on first visit for new and existing users, once, always skippable; EN / UK switch on the intro; the spoken "Hallo!" on the first tap was removed (owner, 2026-12-19): the intro plays no sound. The tour does not open a real session. One-time tips inside sessions: maybe later.
