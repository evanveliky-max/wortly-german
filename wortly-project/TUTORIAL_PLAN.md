# Tutorial and intro: implementation plan

Status: **draft, waiting for the owner's approval** (AGENTS.md rule 3: plan first, code after OK).

Goal: a first-run **intro screen** where the mascot explains what Wortly is (flash cards for Goethe A1 German), then an optional **guided tour**: the mascot jumps next to each mode and major feature and explains it in a speech bubble. The tour can be replayed from **Settings**.

---

## 0. Suggestions and fixes to the original idea

These come from reading the code and AGENTS.md. Each one is a recommendation; the open questions in section 6 are where your decision is needed.

1. **Language first.** The app is English and Ukrainian. The intro is the very first thing a new user sees, so it should show a small **EN / UK switch** on the intro screen (prefilled from the browser language, as today). Otherwise a Ukrainian speaker may read the whole intro in English.
2. **The mascot rules still apply** (AGENTS.md "Mascot animation rules"). "Jumping on the screen" fits them if:
   - the jump happens **only when the user taps Next/Back** (an answer to a user action), once, about 0.5 s;
   - the mascot is **still** while the user reads: no idle bobbing, no blinking, no looping;
   - **no typewriter effect** on the bubble text (it pulls the eye and slows reading). The bubble pops in, the text is there at once;
   - **Animations off / reduced motion:** the mascot and bubble just appear at the new spot, no jump.
3. **The tour does not start a real session.** A real session changes progress, opens the keyboard on iPhone and uses the fragile session window. The tour stays on the main screens and *explains* what happens inside a session (swipe, Check, streak, progress bar). Optional phase 5 adds one-time tips inside real sessions later.
4. **Existing users should not be blocked by the intro.** Users who already have progress get a single small mascot bubble ("New: a quick tour of Wortly. Show me / No thanks") instead of the full-screen intro. New users get the full intro. (Question 2 below.)
5. **The tour must not depend on your SVGs to start.** Until the poses arrive, the tutorial uses the existing pixel sausage (`Char`, front view). Each pose then replaces the fallback one by one.
6. **Tests:** every existing e2e test starts with empty localStorage, so the new intro would cover the app and break about 46 tests. Step 1.3 fixes this up front (tests mark the tutorial as done unless a test asks for it).
7. **Settings:** "Show tutorial" is an **action** item in the gear menu, not a toggle, so it does not break rule 4 (no new Settings toggles).
8. **End with an action.** The last step offers "Sort my first words", which closes the tour and selects Sort new words. A tour that ends in doing something sticks better than one that ends in "Done".
9. **Backup message.** The tour is the one place every user sees, so the Settings step says plainly that progress lives only in this browser and how to back it up.

---

## 1. Foundations (no visible change yet)

Each step is one small commit; tests stay green after each.

### 1.1 Tutorial state module (`lib/tutorial.ts`)
- New localStorage key **`wortly-tutorial-v1`**, value `{"version":1,"status":"done"|"skipped","at":"<ISO date>"}`.
- Pure functions: `readTutorialState(storage)`, `writeTutorialState(storage, status)`, `tutorialEntry(state, hasProgress) -> "intro" | "offer" | "none"`.
- The `version` field lets a future "what's new" mini tour show once per new feature.
- **Not** added to `DATA_KEYS` (same as `wortly-locale` and `wortly-fx-v1`), so `storage-keys.test.ts` stays as it is and restoring a backup does not replay the tour.
- Done when: `tests/unit/tutorial.test.ts` covers new user, existing user, skipped, done, corrupted value, storage that throws (private mode).

### 1.2 Step definitions (`lib/tutorial-steps.ts`)
- One array of steps, data only:
  ```ts
  type TourStep = {
    id: string;                 // "tabs", "sort-mode", ...
    target?: string;            // data-tour value; no target = centered bubble
    pose: MascotPose;           // "wave" | "point" | "think" | ...
    text: string;               // English source; Ukrainian via UI_UK
    title?: string;
    before?: { tab?: "practice" | "bank"; mode?: Mode };  // what the app shows during the step
  };
  ```
- Step list draft in section 4.
- Done when: unit test checks ids are unique and every `text`/`title` has a `UI_UK` entry.

### 1.3 Keep the existing tests unaffected
- `tests/e2e/fixtures.ts`: in the existing `addInitScript`, set `wortly-tutorial-v1` to `done` unless the test sets a `freshUser` option.
- Done when: `npm run test:all` passes with no change in visual snapshots.

### 1.4 Tour anchors in `app/page.tsx`
- Add `data-tour="..."` attributes only (no behaviour change) to: main tabs, category picker, the three mode buttons, status picker, Start session button, Refresh known tab, Word bank tab, bank search and filters, stats card, first word card, + Add word, Settings button.
- Done when: build and tests pass; a quick script confirms every `target` in `tutorial-steps.ts` exists in the DOM on its tab.

---

## 2. Mascot and speech bubble (visual pieces, built in isolation)

### 2.1 Pose renderer (`components/tutorial/TutorialMascot.tsx`)
- `<TutorialMascot pose="wave" flip={false} size={...} />`.
- Poses are SVG files in `components/tutorial/poses/`, imported as assets and drawn with `<img>` (Vite inlines them into the single-file build; `<img>` also means no script inside an SVG can ever run).
- CSS `image-rendering: pixelated` so pixel art stays sharp.
- Missing pose: falls back to the existing `Char` front view.
- `flip` mirrors a pose with `scaleX(-1)` (one "point" pose covers left and right).

### 2.2 Speech bubble (`components/tutorial/SpeechBubble.tsx`)
- Rounded box with a tail that points at the mascot (tail side as a prop).
- Contains: optional title, text, step dots ("3 / 12"), Back, Next, Skip tour.
- `aria-live="polite"` so screen readers read each step; buttons are real buttons with text.
- Fits 332 px width (the narrowest width the tests use), text at least 15 px.

### 2.3 Jump-in animation (CSS block `/* v21: tutorial */` in `app/globals.css`)
- `tut-jump`: mascot moves from the old spot to the new one in one arc, about 0.5 s, runs once per step change.
- `tut-pop`: bubble scales from 0.9 to 1 and fades in, about 0.2 s.
- `html.fx-off` turns both off.
- Done when: a temporary dev page (or Storybook-free test route `?tour-demo=1`, removed later) shows every pose with the bubble at 332 px and 700 px.

---

## 3. Intro screen and tour engine

### 3.1 Intro screen (`components/tutorial/IntroScreen.tsx`)
- Full-screen, above the app. Mascot (pose `wave`) with the bubble:
  - **Hallo! I'm {name}.** Wortly helps you learn the words for the **Goethe A1** German exam with **flash cards**.
  - About **700 words**, and you can add your own.
  - It remembers which words you know and brings back the ones you miss.
- Second card (pose `card`): **How it works**: 1. Sort new words. 2. Practice them. 3. Refresh what you know.
- EN / UK switch at the top (uses the existing `changeLocale`).
- Buttons: **Show me around** (starts the tour) and **Skip, I'll explore** (writes `skipped`).
- Optional (question 5): the mascot says "Hallo!" out loud with the existing German speech (`playGerman`) on the first tap.

### 3.2 Tour overlay (`components/tutorial/TourOverlay.tsx`)
- Rendered in a portal on `document.body`, `role="dialog"`, `aria-modal="true"`.
- **Spotlight:** a dark layer with a cut-out around the target (`getBoundingClientRect` + padding). Taps on the page underneath are blocked during the tour (simpler and safer than letting users click through).
- **Placement:** target in the top half of the screen: mascot and bubble below it; bottom half: above it. On phones (width under 500 px) the bubble spans the width; the mascot stands at the edge nearest to the target and points at it (`point` pose, flipped as needed).
- Before each step: run `before` (switch tab or mode), then `scrollIntoView({ block: "center" })` the target, then measure.
- Re-measure on `resize`, `scroll` and `visualViewport` resize.
- A missing target (for example the word bank is empty after a filter): the step shows centered without a spotlight instead of failing.
- Keyboard: Right/Enter = Next, Left = Back, Esc = Skip. Focus moves to Next on each step and returns to where it was when the tour ends.

### 3.3 Wiring in `app/page.tsx` (kept small)
- State: `tutorial: "intro" | "tour" | "offer" | null`, set once on load from `tutorialEntry(...)` (after `ready`, so progress is known).
- `onStepEnter(step)` calls the existing `setTab` / `chooseMode`.
- On start, remember the user's tab and mode; on Skip or Finish, put them back (except "Sort my first words", which selects Sort new words).
- The tour never runs while a session is open.

### 3.4 Replay from Settings
- New gear-menu item **Show tutorial** (icon `GraduationCap` or `HelpCircle`), placed above "Data safety".
- Opens the intro screen again. Starts on the next animation frame after the menu closes (Radix returns focus to the gear button when the menu closes; starting in the same frame would fight it).

### 3.5 Existing-user offer
- If `tutorialEntry` returns `offer`: a small mascot bubble in the bottom corner, once: "New: a quick tour of Wortly." with **Show me** / **No thanks**. Either choice writes the state; it never comes back.

### 3.6 Ukrainian
- Every new string goes into `UI_UK` (rule 6). The tutorial components get `locale` as a prop and translate with `localizeText` (moved or exported from page.tsx), because `localizeNode` does not reach inside child components.
- `tests/unit/i18n.test.ts` already checks values are Cyrillic and non-empty.

---

## 4. Tour content (draft, English)

| # | Target | Pose | Text |
|---|---|---|---|
| 1 | main tabs | point down | Three places: **Practice** to learn, **Refresh known** to keep old words fresh, **Word bank** to see everything. |
| 2 | category picker | point | Pick a topic, like **Food** or **Family**, or keep **All words**. |
| 3 | Sort new words | point | Start here. I show you new words one by one. **Swipe right** if you want to learn it, **left** to skip. |
| 4 | Smart mix + status picker | think | Practice the words you're learning. Words you get wrong come back more often. |
| 5 | More drills | point | Focused drills: meaning, recall, der/die/das and plurals, conjugation, past tense, separable verbs. |
| 6 | Start session | point up | In a session the bar shows your progress (I run along it!), the flame counts answers in a row. Tap ✕ any time, your place is saved. |
| 7 | Refresh known | think | Known words fade if you never see them. Refresh them here now and then. |
| 8 | Word bank tab + search | read | Every word with its meaning, example and audio. Search and filter by status, type or accuracy. |
| 9 | stats card | thumbs up | Your progress: how many words are known, learning, and your accuracy. **View history** shows past sessions. |
| 10 | first word card | point | Tap the speaker to hear it, the status to move it, the pencil to edit it or add your own memory tip. |
| 11 | + Add word | point | Missing a word? Add your own. It joins your practice. |
| 12 | Settings | point | Language, animations, and **backup**. Your progress lives only in this browser, so download a backup now and then. You can replay this tour here too. |
| 13 | (centered) | celebrate | That's it! Ready? Buttons: **Sort my first words** / **Close** |

Tone: short sentences, one idea per bubble, at most about 30 words, so it fits a phone without scrolling.

---

## 5. Tests and docs

### 5.1 E2E `tests/e2e/tutorial.spec.ts`
- Fresh user sees the intro; **Skip** hides it and it stays hidden after reload.
- Full tour at 332 px and 700 px: every step's target is visible inside the spotlight, the bubble is fully on screen and does not cover the target.
- Back and Esc work; focus lands on Next.
- Settings, Show tutorial replays it.
- Existing user (progress in storage) sees only the small offer.
- **Progress unchanged:** `wortly-progress-v4` is identical before and after the tour.
- Tab and mode are restored after Skip; "Sort my first words" selects Sort new words.
- Animations off: no `tut-jump` animation runs.
- Ukrainian: no English text in the intro and bubbles (extend `ukrainian.spec.ts`).
- No new visual snapshots without your OK (AGENTS.md rule).

### 5.2 Docs (same commit as the feature)
- `FEATURES.md`: new "Intro and tutorial" section; Settings list gets "Show tutorial".
- `AGENTS.md`: files table, new key `wortly-tutorial-v1`, CSS block v21, mascot tutorial poses under "Mascot animation rules", test counts.

### 5.3 Manual iPhone checklist (cannot be automated)
- Intro and tour on iPhone Chrome: spotlight lines up after scrolling, nothing jumps when the address bar hides or shows.
- Replay from Settings while scrolled down the word bank.

---

## 6. Open questions for the owner

1. **Mascot name?** Suggestions: *Wursti*, *Bruno Bratwurst*, *Herr Wurst*. Or no name.
2. **Existing users:** small one-time offer (recommended), full intro, or nothing?
3. **Tips inside real sessions** (phase 5, later): first time each mode opens, one short bubble at the top ("Swipe right to learn"). Useful, but it touches the fragile session window and the iPhone keyboard. Do it later as a separate step, or skip?
4. **EN / UK switch on the intro screen:** yes?
5. **Mascot says "Hallo!" out loud** on the intro (existing German speech)? Off by default is also fine.

---

## 7. Mascot poses (SVG) wanted

### Poses
| Pose id | Used for | Notes |
|---|---|---|
| `wave` | intro, greeting | one arm up, waving frame |
| `talk` | default explaining | neutral, mouth open |
| `point` | most tour steps | pointing **sideways** (mirrored in code for the other side) |
| `point-up` | targets above the mascot | |
| `point-down` | targets below the mascot | optional, `talk` can stand in |
| `card` | "flash cards" intro | holding a small card with "der / die / das" or "A1" |
| `think` | Smart mix, Refresh known | hand on chin |
| `read` | Word bank | holding an open book |
| `thumbs-up` | stats | |
| `celebrate` | last step | arms up, hat in the air |
| `crouch` | optional: frame before the jump | squash, makes the jump feel alive |

### Technical spec (so the poses swap without jumping around)
- **Same canvas for every pose**, for example `viewBox="0 0 48 48"`, with the **feet on the same bottom row** and the body centred in the same place. Only arms, hat and face change.
- Pixel style like the current sausage: integer coordinates, `shape-rendering="crispEdges"`, the same colours as `FRONT` in `components/pixel-fx.tsx`.
- Transparent background; no embedded images, fonts, text, scripts or CSS animations.
- No text inside the SVG (it cannot be translated; e.g. "A1" on the card is fine).
- File names = pose ids: `wave.svg`, `point.svg`, ...
- If a pose has an obvious left/right (pointing), draw it pointing **right**.

---

## 8. Order of work (each line is one small commit)

1. 1.1 state module + unit tests
2. 1.3 test fixtures default to "tutorial done"
3. 1.2 step definitions + UI_UK strings + unit test
4. 1.4 `data-tour` anchors
5. 2.1 pose renderer with `Char` fallback
6. 2.2 speech bubble
7. 2.3 CSS v21 animations + Animations-off rules
8. 3.1 intro screen
9. 3.2 tour overlay (spotlight + placement)
10. 3.3 wiring in page.tsx, tab/mode switch and restore
11. 3.4 Settings "Show tutorial"
12. 3.5 existing-user offer
13. 3.6 Ukrainian pass
14. 5.1 e2e tests
15. 5.2 FEATURES.md and AGENTS.md
16. Drop in the SVG poses (any time after step 5; one commit per batch)
17. Phase 5 (optional, after your decision): in-session first-time tips
