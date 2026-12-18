# Wortly testing plan (step by step)

This plan is written so any agent can execute it exactly. Follow the steps in order. Do not skip, merge or "improve" steps. Read `AGENTS.md` first.

## Rules for the agent executing this plan

1. **One phase per turn.** Finish a phase, report to the owner, wait for "continue". Do not start the next phase on your own.
2. **Do not change app code** (`app/`, `components/`, `persist.ts`, `index.html`) except in Phase 2, and there only by moving functions without changing them.
3. **A failing test is not a reason to change the app.** Decide which it is:
   - *Test bug* (wrong selector, missing wait, wrong assumption): fix the test.
   - *App bug*: stop, mark the test `test.fixme(...)` with a comment explaining the bug, and report it to the owner. Never fix the app without the owner's OK.
   - If you cannot tell which, investigate (screenshot, trace, `page.evaluate`) before deciding. Never guess.
4. **Tool time limits.** A shell call is stopped after at most 10 minutes (often 2). So:
   - While writing a spec, run only that file: `npx playwright test tests/e2e/<file>.spec.ts --reporter=line`.
   - Run the full suite only in the background: `nohup npx playwright test --reporter=line > ../e2e.log 2>&1 &`, then read `../e2e.log` in short calls (`sleep 60; tail -c 2000 ../e2e.log`). Never write a wait loop longer than the call's time limit.
   - Before starting a run, check none is running: `pgrep -fa "playwright test"`. Stop leftovers with `pkill -f "playwright test"; pkill -f "vite preview"`.
5. **Network:** the sandbox cannot download Playwright browsers. Use the system Chrome at `/usr/bin/google-chrome` (already set in `playwright.config.ts`). Do not run `npx playwright install`.
6. Report in plain language, no em dashes. Say what passed, what failed, what you could not verify.

## Status

- Phase 0: done.
- Phase 1: done. 23 tests green (round-of-20 tests removed with the feature). Owner to decide: the wrong-answer field shake (`.answer-input.wrong`) still runs with Animations off; the session window's opening slide (`sw-open`) too.
- Phase 2: done. Moved unchanged to `lib/answers.ts`, `lib/locale.ts`, `lib/backup.ts` (verified line by line); 25 unit tests green; regression suite still green. Not extracted: the past-tense and separable checks are inline in `check()` and use React state (they call the tested `matchesConjugation`). `roundProgress` no longer exists. Owner to decide: typing "die" before a plural is wrong; for a word without a plural an empty answer matches; a double space inside a phrase is wrong; a Russian browser gets the Ukrainian interface.
- Phase 3: done. `tests/unit/word-data.test.ts` (9 tests), `tests/unit/storage-keys.test.ts` (1), `tests/e2e/backup.spec.ts` (3: round trip, invalid file, v3 to v4 migration). Totals: 35 unit, 26 e2e planned (new backup spec run on its own: 3 green; app code not changed). Findings: (a) after a restore the app adds missing counters (correct, mistakes, accuracySum, accuracyCount) on first load, so the round trip test compares "everything saved before is still there"; (b) the v3 migration does not carry over a `known` flag, it infers status from passed modes and last result; I could not verify whether real v3 saves ever had `known`; (c) `IRREGULAR_PRESENT` has a spare entry "treffen" that no word uses (the word is "(sich) treffen"), harmless; (d) 21 words of kind verb/modal verb have no past form (for example "an sein", "hinten", "zusammen", and the 7 modals), recorded in the test.
- Phase 4: done. `UI_UK` moved unchanged to `lib/i18n.ts` (checked line by line, build ok). `tests/unit/i18n.test.ts` (4 tests, 39 unit total), `tests/e2e/ukrainian.spec.ts` (2 green, 5 `test.fixme`). Findings for the owner: (a) in Ukrainian the Check button of Recall, Noun forms, Conjugation, Past tense and Separable verbs reads "Перевірити · до 2 балів" (Check, up to 2 points) although the English UI has no points labels; cause: the key "Check" is defined twice in `UI_UK` and the later value wins; (b) 64 keys are defined twice, 17 of them with different values (for example Known: "Вивчене" vs "Вивчені", Data safety: "Збереження даних" vs "Безпека даних"), the later one wins; (c) 7 Ukrainian values have leading or trailing spaces (for example the "False friend: bald means..." hint); I did not check whether it is visible; no other English labels were seen on Practice, Word bank, mode menu, question, result and complete screens.
- Phase 5: done. Baselines shown to the owner, who said "continue" (taken as approval; do not update them without the owner's OK). `tests/e2e/visual.spec.ts`: question (Meaning), header only, result after wrong answer, article picker after Check (Noun forms), complete screen. Stable: 10/10 green on repeat. Toasts are hidden in this spec only (under touch emulation they never auto-dismiss and covered the top of the first baselines, which were thrown away before approval). Both things seen in the first baselines were fixed at the owner's request: (a) the Meaning placeholder was hard-coded Ukrainian in the English UI (now "Type the meaning"; the Ukrainian UI still shows "Введіть переклад"); (b) an empty footer on the complete screen kept 18px compact padding and a shadow (CSS v16). Baselines were regenerated once for this (still unapproved). The spec now fixes the shuffle (`crypto.getRandomValues` stub in the test only) and uses `maxDiffPixels: 100, threshold: 0.1`; 15/15 green on repeat. The monkey is not in these shots on purpose: it is only drawn with Animations on.
- Phase 6: done. AGENTS.md Testing section rewritten (layers, fixme list, owner-to-decide list, rules); archive rebuilt.

## State before Phase 1 (historical)

Already done (verify, do not redo):
- `@playwright/test` 1.52 and `vitest` 3 are in `devDependencies`.
- `package.json` scripts: `build`, `dev`, `test` (Vitest), `test:e2e` (Playwright), `test:all`.
- `playwright.config.ts`: builds, serves on port 4173 with `vite preview`, iPhone-sized window 393x700, touch, `en-US`, system Chrome.
- `tests/e2e/fixtures.ts`: every test fails on an uncaught page error.
- `tests/e2e/helpers.ts`: `markWords`, `chooseMode`, `startSession`, `answerAndCheck`, `monkeyLeft`, `bottomOf`, locators.
- Specs (first drafts, not yet green): `layout`, `articles`, `session`, `progress`, `accessibility-and-fx`.
- `.gitignore` with `node_modules`, `dist`, `test-results`, `playwright-report`.

Known failures from the first run (to be fixed in Phase 1):

| Test | Symptom | Most likely cause (verify!) |
|---|---|---|
| layout 332px: Meaning, Noun forms, Conjugation | Next bottom 351 to 443 > 332 | Measured right after Check while the card is still smooth-scrolling to the result. Test bug: wait for scrolling to stop. |
| articles | `locator.click` timed out | Unknown. Get the trace before changing anything. |
| Animations off | 3 animations running | Unknown which. List them first; may be toasts or Radix, not the app's pixel effects. |

Unverified app change: the header progress bar and monkey use rounds of 20 answers (`roundProgress` in `app/page.tsx`). It has never been tested in Refresh known. Phase 1 covers it.

## App facts a test author needs

- **Fresh state per test:** each Playwright test gets a new browser context, so localStorage starts empty (all 696 words are "new").
- **Marking words:** Word bank tab, `.card-status-button` nth(i), menu item `Learning` or `Known`. Each mark shows a toast; toasts stack and cover buttons for several seconds. After marking, wait 5 s (already in `markWords`).
- **Mode menu:** `.practice-mode-list > button` nth(2) opens a menu with: `Meaning`, `Recall`, `Noun forms`, `Conjugation`, `Past tense`, `Separable verbs`. Other top modes are clicked by text: `Sort new words`, `Refresh known`, `Smart mix`.
- **Start:** button `Start session`. Resume: button `Continue` (exact).
- **Session window:** `.session-window`. Header: `.session-header` with `.session-close`, `.progress-run` (bar + `.monkey-slot`), `.session-progress-actions strong` (counter `"3 / 12"`), `.practice-word-menu-trigger`.
- **Typing modes:** inputs in `.session-window .practice-card input` (ignore `.kbd-proxy`). Check button: `.practice-card .primary-action` (label `Check meaning` in Meaning, else `Check`). Skip: `.skip-link`. Article picker: `.article-picker button` (classes `picked`, after check `right` / `wrong` / `dim`). Check is disabled until an article is chosen.
- **Result:** `[data-result]`; buttons in `.result-actions` (`Next`, and in Refresh known `Keep known`, `Add to practice`). After Check the card **smooth-scrolls** to the result for about 0.5 s.
- **Sort new words:** `Reveal German`, then `Add to learning` or `Skip`.
- **Complete screen:** `.session-window .session-complete` with `Practice this list again`, `Done`. After Done, `.session-start` says `Session complete`.
- **Animations setting:** localStorage `wortly-fx-v1` = `"on"` / `"off"`; off adds class `fx-off` to `<html>`.
- **Locale:** localStorage `wortly-locale` = `"en"` / `"uk"`. Browser locale `uk-*` also switches labels, so keep `en-US` unless testing Ukrainian.

---

## Phase 0: Verify the setup (no new tests)

1. `cd wortly-project && npm install` (should be up to date).
2. `npx vite build` must print `built in`.
3. `npx playwright test --list` must list the specs without errors.
4. `npx vitest run --passWithNoTests` must exit 0.

Done when: all four succeed. Report the test count from step 3.

## Phase 1: Make the regression suite green

Work file by file in this order. For each file: run it alone, triage every failure (rule 3), fix, rerun until green or `fixme` with a reported app bug.

### 1.1 `playwright.config.ts`
- Lower `timeout` from 180 000 to 60 000 ms so a stuck test fails fast.
- Add `use.trace: "retain-on-failure"` and `use.screenshot: "only-on-failure"`.
- Add `expect: { timeout: 10_000 }`.

### 1.2 `helpers.ts`
- Add `waitForScrollEnd(page)`: poll `document.querySelector('.session-window .practice-card').scrollTop` every 100 ms until it is unchanged for 3 polls (max 3 s).
- Call it at the end of `answerAndCheck` and at the end of `startSession`.

### 1.3 `session.spec.ts` (3 tests)
Complete screen, Skip word, resume after reload. Expected: green without app changes.

### 1.4 `progress.spec.ts` (3 tests)
- Sort new: counter and monkey advance; monkey restarts after 20.
- Refresh known: counter and monkey advance (uses `Keep known`).
- **Add:** Refresh known with 25 known words, answer 21: monkey position after 21 is less than after 19 (round reset).
- If Refresh known fails because the monkey does not move, that is the owner's open bug: mark `fixme`, report the numbers (counter, `monkeyLeft` before/after, the progress indicator's `style.transform`).

### 1.5 `layout.spec.ts` (12 tests + header)
- With `waitForScrollEnd`, Next must be fully inside the window at 332 px and 700 px in all six modes.
- If it still fails after the wait, it is an app bug (the owner relies on Next being visible): `fixme` + report mode and numbers.

### 1.6 `articles.spec.ts`
- Run with `--trace on`, open the failure screenshot under `test-results/`, find which click timed out. Likely candidates: the skip loop never reaching a noun, or a toast covering a button.
- Rewrite the test so it is deterministic: mark only nouns is not possible from the UI, so loop `Skip word` at most 15 times until `.article-picker` exists; if none appears, fail with a clear message.
- Assertions: Check disabled before an article is chosen; enabled after; after Check exactly one `button.right`; if the picked button is not the right one, it has class `wrong`; all three buttons disabled.

### 1.7 `accessibility-and-fx.spec.ts`
- First list the running animations: `document.getAnimations().map(a => [a.animationName, a.effect.target.className])`. Put the result in your report.
- The rule to test is "with Animations off, the app's own effects do not run": restrict the check to elements inside `.monkey, .streak, .confetti, .px` and the session window's own animations. Toasts and menus are not part of the setting.
- If app effects still run with `fx-off`, that is an app bug: `fixme` + report.

### 1.8 Full run
- Run the whole suite in the background (rule 4). It must end with all passed or only `fixme` tests that were reported.

Done when: the full suite is green except reported `fixme`s. Report: number passed, list of `fixme`s with the bug each documents, total run time.

## Phase 2: Unit tests (Vitest) with function extraction

### 2.1 Find the functions (read only)
Run `grep -n "^function \|^const .* = (" app/page.tsx` and locate: `matchesGerman`, `matchesMeaning`, `matchesPlural`, `matchesConjugation`, the past-tense and separable checks, `browserLocale`, `isBackupPayload`, and any normalisation helpers they call. Write the list with line numbers in the report. If a name does not exist, report it; do not invent one.

### 2.2 Extract (the only allowed app change)
- Create `lib/answers.ts` (matching + normalisation) and `lib/locale.ts` (`browserLocale`). Move each function **unchanged** (copy the exact body), add `export`, import it back in `app/page.tsx`.
- Move only pure functions (no React, no `localStorage`, no `window` except where the original already reads it). If a function depends on React state, leave it and report.
- Move `roundProgress` math into `lib/progress.ts` as `roundProgress(completed, total, round = 20)` returning `{ percent, index, done, size }`, used by `page.tsx`. Same numbers as today.
- After extraction: `npx vite build` must pass and the **full Phase 1 suite must still pass**. If anything differs, revert the extraction of that function.

### 2.3 Write tests in `tests/unit/*.test.ts`
- Add `vitest.config.ts` with `test.include: ["tests/unit/**/*.test.ts"]` so Vitest never picks up Playwright specs.
- Test **current behaviour**. For each case, call the function and assert what it returns today. If a result looks wrong (for example `ae` is not accepted for `ä`), keep the assertion of today's behaviour, add a comment `// owner to decide`, and list it in the report. Do not change the function.
- Cases:
  - `matchesGerman`: exact; different case; leading/trailing/double spaces; with and without article; umlaut and `ß` spellings; a wrong word.
  - `matchesMeaning`: exact; synonym or comma-separated alternative from the data; punctuation; Ukrainian meaning when given; empty input.
  - `matchesPlural`: with and without `die`; words without plural.
  - `matchesConjugation`: each person for one regular and one irregular verb; wrong form.
  - `roundProgress`: total 0; total 12 (no rounds); total 696 at 0, 1, 19, 20, 21, 695, 696.
  - `browserLocale`: `uk-UA` and `uk` give `uk`; `en-US`, `de-DE` give `en`.

Done when: `npm test` is green, build passes, Phase 1 suite still green. Report the "owner to decide" list.

## Phase 3: Data safety tests (Vitest)

1. **Word data** (`tests/unit/word-data.test.ts`), importing `app/word-data.ts`: 696 words (or the real count, reported); every word has German text and an English meaning; every noun has `der`/`die`/`das`; ids unique; every verb in `verb-forms.ts` has all six present-tense persons.
2. **Backup validation:** if `isBackupPayload` was extracted in Phase 2, test that it accepts a real payload shape and rejects `null`, `{}`, a payload with a wrong `data` type, and a string.
3. **Storage keys frozen:** find the list of persisted keys (`DATA_KEYS` in `app/page.tsx`, read it). Copy it into the test as the expected list. The test fails if the list changes, with the message "storage keys changed: add a migration and update this test".
4. **Backup round trip (Playwright, `tests/e2e/backup.spec.ts`):** mark 3 words Learning, read all `wortly-*` localStorage values, download a backup via Settings, clear storage, restore the file, reload, compare values. If the download cannot be captured with `page.waitForEvent("download")`, report and skip.
5. **Migrations:** only if migration code from `wortly-progress-v3` exists (grep first). Seed v3 data with `addInitScript`, load, assert progress appears in v4. If no migration code exists, report that and skip.

Done when: all green, skipped items reported.

## Phase 4: Translation tests

1. `tests/unit/i18n.test.ts`: if `UI_UK` can be imported (extract to `lib/i18n.ts` in the same way as Phase 2 if needed, unchanged): no value is empty; no value equals its key except an allow-list (`Wortly`, `der`, `die`, `das`, German words).
2. `tests/e2e/ukrainian.spec.ts`: with `wortly-locale` = `uk`, visit Practice, Word bank, a Meaning session and the complete screen. Collect visible button and heading texts. Fail if any equals one of these English labels: `Practice`, `Word bank`, `Refresh known`, `Start session`, `Check`, `Next`, `Skip word`, `Session complete`, `Done`. Report any other English text you notice, but do not fail on it.

Done when: green, or failures reported as missing translations (the owner decides; do not add translations yourself).

## Phase 5: Visual snapshots

1. `tests/e2e/visual.spec.ts` with animations disabled (`wortly-fx-v1` = `off` via `addInitScript`) and fixed data (mark the same 3 words).
2. Screens: session question (Meaning), result after a wrong answer, article picker after check, complete screen, header only.
3. Use .
4. Create baselines with `--update-snapshots` **once**, send the images to the owner for approval. After approval, never update baselines without the owner's OK.

Done when: baselines approved and the visual spec green.

## Phase 6: Wrap up

1. Update `AGENTS.md`, section "Testing": commands, what each layer covers, the `fixme` list, the rule that tests must pass before shipping.
2. Remove the "Planned" wording that is now done.
3. Rebuild the project archive without `node_modules`, `dist`, `test-results`.
4. Report: commands to run, counts per layer, open `fixme`s and "owner to decide" items.

## Optional later (ask the owner first)

- Git repository for the project.
- GitHub Actions: run `npm run test:all` on every push, then deploy.
