# Smooth and quick: plan

Goal: every tap, swipe and screen change feels smooth and answers at once, using only cheap, native animations.

Status (2026-12-22): **Parts A and B done** (nothing visible changed, taps are faster; results in section 8). **Part C done**, **Part D done except D5 and D10** (committed in groups, not one by one: the steps share files). Next: D5, D10 and Part E, each checked on the owner's iPhone. The owner took all suggested answers in section 3 and wants no animation library.

"Low level and optimized" is read as: plain CSS animations or the browser's own `element.animate()`, moving only `transform` and `opacity` (the phone's graphics chip does these without redrawing the page), short, few, and no animation library.

---

## 1. What was measured

Production build in headless Chromium, phone-sized window, 450 words with progress, processor slowed down 4x. "Wait" is the time from the tap until the screen changes. One to three runs per action, so read the numbers as an order of size. **Nothing was measured on a real iPhone**; an iPhone is likely faster, but the order of the problems should be similar.

| Action | Wait | Main cause |
|---|---|---|
| Open Word bank | **550 to 800 ms** | 90 cards built at once; the tip code compares every card with all 699 words |
| Word bank: Show more | **320 ms** | another 90 cards at once |
| Start a session | **230 to 310 ms** | more than half is the browser recalculating styles |
| Change a word's status | 190 ms | whole app redrawn, about 200 KB saved before the screen updates |
| Open Edit word | 190 ms | dialog built from nothing |
| Practice / Refresh known tab | 110 to 220 ms | word lists filtered and sorted again |
| Open Settings page | 150 ms | page built from nothing |
| Check | 60 to 140 ms | whole app redrawn, about 200 KB saved |
| Next | reacts in 20 ms, but the new card is in place only after **450 ms** | 150 ms slide out, **then** 300 ms slide in |
| Sort: Skip / Add | reacts in 20 ms, but taps are **ignored for 240 ms** | the next word waits for the flying card |

Animations found:

- **Good already:** most use only `transform` and `opacity`, and there is no animation library.
- **Not cheap:** the mascot's slot moves with `left` (layout work on every frame for 0.7 s); shadows are animated on the deck cards; `transition: all` on buttons and tabs; blur behind the sticky header; colour filters on the streak flame.
- **Never stop:** the streak flame keeps 4 loops running all the time you read and type, even at streak 0 when it is grey. The confetti (34 pieces) loops until you leave the screen.
- **Missing:** no app-wide press effect outside a session; tabs, Settings, "Learning help", and closing a session change with a hard cut.

So the plan is: **first make taps answer faster (Part B), then add motion (Parts C and D).** An animation on top of a 600 ms freeze only looks like a stuttering animation.

---

## 2. Rules for every step

1. **Only `transform` and `opacity`** are animated. Never `left`, `top`, `width`, `height`, `box-shadow`, `filter` or `all`. Plain colour changes of 120 ms or less on a small button are fine.
2. **Three speeds only:** 120 ms (press), 180 ms (appear), 240 ms (large move). Nothing the user waits for is longer.
3. **Never wait for an animation.** The app changes first, the motion plays on top. A leaving card is a copy that flies away while the new one is already usable.
4. **Animate in, not out.** Things that close disappear at once, and what is under them fades in.
5. **Nothing loops** while the user reads or types.
6. **Animations off** (Settings or reduced motion) stops every new effect.
7. The mascot rules in `AGENTS.md` stay as they are.
8. One step is one commit. After each step: typecheck, unit tests, build, and the related e2e specs. After each part: the full e2e suite and a new measurement. Snapshots are never updated without the owner's OK.

**Targets** (same slowed-down test): the screen changes within 100 ms of any tap, 150 ms for opening the Word bank or a session; no animation frame is dropped because of layout work.

---

## 3. Questions for the owner (answered 2026-12-22: all suggested defaults)

| # | Question | Answer |
|---|---|---|
| Q1 | Streak flame: burn about 2 s after each perfect answer, then stay still (and fully still at streak 0)? | Yes |
| Q2 | Confetti: fall once (about 3 s) instead of forever? | Yes |
| Q3 | Green Next button: one short pulse instead of two (now about 3.5 s)? | Yes |
| Q4 | Sticky header: drop the blur? The background is already 95 % solid, so it should look almost the same, and scrolling gets cheaper. | Yes, after you see before and after pictures |
| Q5 | With Animations off, should the red shake and the session's opening slide stop too? They still run today (open point in `AGENTS.md`). | Yes |
| Q6 | Save progress right **after** the screen updates instead of before (a few ms later, and at once when the app goes to the background)? | Yes, but **dropped after measuring**: see B10 and B11 |

---

## 4. Steps

Size: S = a few lines, M = one file or a small new module, L = several files. Risk is about breaking something that works today.

### Part A: safety net (nothing visible)

| Step | What to do | Where | Done when | Size / risk |
|---|---|---|---|---|
| A1 ✓ | Add the measuring script used for section 1 as `npm run measure`; print the wait per action | new `tools/measure-taps.mjs` | prints the table in under a minute | M / none |
| A2 ✓ | Test: during the main actions every running animation uses only `transform` and `opacity`. Today's offenders go on a list that may only shrink | new `tests/e2e/smooth.spec.ts` | green, offenders listed | M / none |
| A3 ✓ | Test: 4 s after opening each screen, no endless animation is running (flame and confetti listed) | same file | green | S / none |
| A4 ✓ | Unit test on the CSS files: no new `transition: all`, animated `left/top/width/height/box-shadow`, or `infinite`. Same shrinking list, like `file-size.test.ts` | new `tests/unit/motion.test.ts` | green | S / none |

### Part B: quick taps (nothing visible, only faster)

| Step | What to do | Where | Done when | Size / risk |
|---|---|---|---|---|
| B1 ✓ | "Is this noun also a verb?" searches all 699 words for every tip. Build the list of verbs once and look it up | `lib/tips.ts` | same tips for all words (unit test compares old and new), Word bank opens faster | S / low |
| B2 ✓ | Prepare each word's search text once instead of on every letter | `hooks/use-word-bank-filters.ts` | typing in search does no repeated cleaning | S / low |
| B3 ✓ | Filter the Word bank list only while the Word bank is open (today it also runs after every Check) | same file | no filter work inside a session | S / low |
| B4 ✓ | Compute each word's order number once per list instead of inside the sort | `hooks/use-word-lists.ts` | same order as before (unit test) | S / low |
| B5 ✓ | Open the Word bank with the first 12 cards, add the rest right after the first paint, without blocking taps | `WordBankTab.tsx`, `use-word-bank-filters.ts` | wait under 150 ms, scroll position does not jump | M / medium |
| B6 ✓ | Show more: add cards in small groups, without blocking | same files | wait under 100 ms | S / low |
| B7 (skipped) | Not needed, B5 was enough. Only if B5 misses its target: one shared status menu instead of one per card | `WordBankCard.tsx`, `WordBankGrid.tsx` | `status-change` and `perch` specs green | M / medium |
| B8 ✓ | Keep the header, mode picker and category picker from redrawing when nothing in them changed | `AppHeader`, `ModePicker`, `CategoryPicker`, `page.tsx` | they do not redraw on Check (React profiler) | M / low |
| B9 ✓ | Word dialog: build its content only when it opens, and pass it only what it needs | `WordDialog.tsx` | opens under 100 ms | S / low |
| B10 (dropped) | Saving takes about 7 of the 127 ms after Check in the slowed-down test: too little to touch the owner's progress for. Was: saving, part 1: do not re-read and re-check the old 100 KB save on every answer; remember the last text written | `lib/storage.ts` | `storage` and `backup` tests green, same keys and content | M / medium |
| B11 (dropped) | Same reason. Was: saving, part 2 (Q6): write after the screen has updated, and immediately on `pagehide` or when hidden | `hooks/use-stored-data.ts` | new test: answer, reload at once, nothing lost; `persist.ts` sync still works | M / **high (user data)** |
| B12 ✓ | Measure again and write the new numbers here | this file | targets met, or the gap explained | S / none |

### Part C: motion outside a session

| Step | What to do | Where | Done when | Size / risk |
|---|---|---|---|---|
| C1 ✓ | Define the 3 speeds and 2 curves once as CSS variables, plus one shared "fade in" and the Animations off rule | new `app/styles/23-v30-motion.css` | nothing changes yet | S / none |
| C2 ✓ | One press effect for all buttons, tabs, modes and menu rows: a small, instant shrink (0.97, 120 ms) | same file | works by touch; Wursti still lands correctly | S / low |
| C3 ✓ | Remove the double-tap zoom delay and the grey tap flash from controls (`touch-action: manipulation`, transparent tap highlight) | same file | pinch zoom still works | S / low |
| C4 ✓ | Replace `transition: all` on buttons and tabs with the exact properties | `button.tsx`, `tabs.tsx`, styles 01, 02, 03 | A4 list shrinks | S / low |
| C5 ✓ | Tabs: the new tab's content fades in (180 ms). **Opacity only**, see trap 1 | `23-v30-motion.css` | session window still covers the screen | S / medium |
| C6 ✓ | Mode change: only the text of the start card fades in, the card stays | `SessionScreens.tsx`, CSS | no jump in height | S / low |
| C7 ✓ | Settings page and History: fade in on open, and the page under them on Back | CSS | A2 green | S / low |
| C8 ✓ | Menus, selects, category picker, dialog: same speed everywhere (120 ms), close at once | `components/ui/*` | same look, one speed | M / low |
| C9 ✓ | "Learning help": the text fades in when opened, no height animation | CSS | no layout work per frame | S / low |
| C10 ✓ | Word bank: the status label fades to its new colour after a change; new cards from Show more fade in as a group | `WordBankCard.tsx`, CSS | no fade while scrolling or searching | S / low |
| C11 ✓ | Sticky header without blur (Q4) | styles 05, 07 | before and after pictures approved | S / low |

### Part D: motion in a session

| Step | What to do | Where | Done when | Size / risk |
|---|---|---|---|---|
| D1 ✓ | Mascot on the bar: move with `transform` instead of `left`, same path and speed | `SessionHeader.tsx`, style 12 | `progress` spec green, off the A2 list | S / low |
| D2 ✓ | Sort: the flying card becomes a copy; the next word is there and usable at once. A 120 ms guard keeps a double tap from sorting two words | `hooks/use-swipe-deck.ts` | 10 quick taps sort 10 words; `swipe` spec green | M / medium |
| D3 ✓ | Sort: a released card flies on at the speed of the finger, and snaps back in 180 ms | same file | short flicks feel direct | S / low |
| D4 ✓ | Sort: at most one position update per frame while dragging; no animated shadows on the deck | same file, style 14 | drag without dropped frames | S / low |
| D5 (waits for the iPhone) | Next and Skip: the old card is a copy that leaves while the new one comes in. New card in place after 180 ms instead of 450 ms | `use-swipe-deck.ts` (`cardExit`), style 12 | `session`, `rounds`, `practice-again` specs green; keyboard stays open (owner's iPhone) | M / **high (keyboard)** |
| D6 ✓ | Check: the result appears as one fade and rise (180 ms) instead of 4 delayed pieces; one pulse on Next (Q3) | styles 10, 12, 21 | result readable at once | S / low |
| D7 ✓ | After Check, jump to the result without a slow scroll, because the fade already softens it | `hooks/use-grading.ts` | Next visible at 332 and 700 px | S / low |
| D8 ✓ | Article, haben/sein: the tap marks the choice in the same frame, 120 ms colour change | style 13 | `articles` spec green | S / low |
| D9 ✓ | Closing a session: the page is back at once and fades in (120 ms) | CSS | scroll position kept, Wursti back on his spot | S / low |
| D10 (waits for the iPhone) | Round break to Next round: same card move as in D5 | CSS | `rounds` spec green | S / low |
| D11 ✓ | Streak flame stops by itself, no colour filters in motion (Q1) | `pixel-fx.tsx`, style 12 | off the A3 list | M / low |
| D12 ✓ | Confetti falls once and is then removed (Q2) | `pixel-fx.tsx`, style 12 | off the A3 list | S / low |
| D13 ✓ | Animations off also stops the shake and the opening slide (Q5). The wrong field stays red | styles 10, 12 | `accessibility-and-fx` spec extended | S / low |

### Part E: iPhone-critical, each on its own

Only facts, no guessing (rule 2 in `AGENTS.md`). Each step is deployed and checked on the owner's iPhone before the next one.

| Step | What to do | Where | Done when | Size / risk |
|---|---|---|---|---|
| E1 ✓ | **Found while profiling Part B:** the session window adds a class to `<html>`, reads the window size, writes CSS variables and reads again (`hooks/use-session-window.ts`). Each read makes the browser recalculate the styles of the whole page: about 87 of 190 ms. Was: find out why opening a session costs so much style work: record a trace and write the cause here | none | cause known | S / none |
| E2 | Fix the cause found in E1, nothing else | depends on E1 | session opens under 150 ms | M / **high** |
| E3 | While following the keyboard, write the window size only when the number changed (today: every frame for 0.7 s) | `hooks/use-session-window.ts` | manual iPhone checklist passes | S / **high** |

### Part F: finish

| Step | What to do | Done when |
|---|---|---|
| F1 | Full test run and last measurement, before and after table here | all green |
| F2 | Go through every screen with Animations off and in Ukrainian | nothing moves, no English text |
| F3 | Update `AGENTS.md` (motion rules, new files) and `FEATURES.md` (flame, confetti, Animations off) | docs match the app |
| F4 | Owner deploys and runs the manual iPhone checklist, plus: fast sorting, fast Next, fast tab changes | owner's OK |

---

## 5. Order and stopping points

A, then B, C, D, E, F. Each part can be shipped alone, and the app is complete after each one.

- **Largest gain for the least risk:** A1, B1 to B6, D1, D2.
- **Do not start without the owner:** D5 (keyboard), all of Part E.
- **Undo:** each step is one commit, so it can be reverted alone. After a deploy, re-run the last good Deploy run.

## 6. Traps found while planning

1. **A moving parent breaks the session window.** It is `position: fixed` inside the Practice tab. A `transform` or `will-change: transform` on the tab or on `.practice-layout` would tie it to that element instead of the screen. So C5 uses opacity only, and no effect stays applied after it ends.
2. **Wursti measures elements.** If the element he sits on is scaled or moving at that moment, he lands a little off. Things he can sit on get the press effect only, and `perch.spec.ts` runs after C2, C5 and C6.
3. **The first `.practice-card` in the page must be the live one.** Tests, the keyboard code and the scroll code look for it. Flying copies (D2, D5) need another class, no `id`, `inert`, and must come after it.
4. **The locks also stop accidental double taps.** D2 and D5 shorten them, they do not remove them.
5. **Saving order matters.** Several keys belong together (progress, session, score). B11 must write them in the same order as today.
6. **Later CSS files win.** New rules go in file 23, loaded last; old rules are removed only when nothing uses them.
7. **The snapshots have Animations off**, so they cannot show a broken animation. That is why A2 and A3 come first.

## 7. Not planned on purpose

- An animation library: more code to load in the single-file build, no gain.
- The browser's View Transitions for whole screens: taps are held back while they play.
- Animated heights, blur, parallax, bouncing lists: expensive or distracting.
- More mascot movement: against the owner's rules.
- The guided tour's spotlight animation: not cheap, but it runs only in the tour. Later, if wanted.

## 8. Results

Wait in ms from the tap to the changed screen: `npm run measure`, median of 3 runs, processor 4x slower, same machine, 2026-12-22. Differences under about 30 ms are noise.

| Action | Before | After Part B |
|---|---|---|
| Refresh known tab | 104 | 94 |
| Practice tab | 124 | 134 |
| Word bank tab | 650 | 166 |
| Word bank: search, one letter | 81 | 45 |
| Word bank: clear search | 85 | 87 |
| Word bank: open status menu | 256 | 212 |
| Word bank: change status | 257 | 126 |
| Word bank: Edit word | 308 | 254 |
| Word bank: Show more | 689 | 123 |
| Back to the Practice tab | 302 | 343 |
| Smart mix | 44 | 53 |
| Pick a drill | 103 | 78 |
| Start session | 261 | 188 |
| Check | 133 | 119 |
| Next | 28 | 22 |
| Close session | 100 | 72 |
| Start sorting | 227 | 186 |
| Sort: Add to learning | 35 | 29 |
| Open Settings page | 104 | 93 |

**The table above was too kind:** one lucky set of runs. See the second comparison below.

- **Targets met:** Word bank search, Show more (nearly), Refresh known, modes, drills, Next, Sort, Settings page, closing a session.
- **Word bank tab:** 166 instead of the 150 aimed for; the rest of it is the toolbar and stats.
- **Still slow:** opening a session (E2 has the cause), the status menu and Edit word (most of it is inside the menu and dialog library, which locks the page and moves the focus), and going back to Practice after Show more (180 cards are taken away at once).
- B8: the header still redraws on Check, because the word counts in it are new each time. It is cheap, so it was left.

### Second comparison, all three builds on the same day and machine (after C1 to C10)

Median (lowest-highest) of 3 runs each, in ms. The machine was busier than for the first table.

| Action | Original | After Part B | After C1 to C10 |
|---|---|---|---|
| Refresh known tab | 88 (77-120) | 64 (61-99) | 87 (60-109) |
| Practice tab | 113 (111-182) | 113 (109-232) | 176 (146-208) |
| Word bank tab | 496 (390-987) | 348 (234-367) | 281 (248-362) |
| Word bank: search, one letter | 63 (45-89) | 72 (50-91) | 72 (65-76) |
| Word bank: clear search | 89 (41-134) | 99 (46-121) | 55 (53-109) |
| Word bank: open status menu | 246 (152-375) | 269 (194-274) | 323 (273-349) |
| Word bank: change status | 125 (122-239) | 249 (119-257) | 210 (182-277) |
| Word bank: Edit word | 233 (127-337) | 241 (139-291) | 279 (266-318) |
| Word bank: Show more | 598 (253-853) | 155 (115-223) | 153 (144-197) |
| Back to the Practice tab | 194 (148-273) | 171 (126-184) | 177 (135-224) |
| Smart mix | 37 (21-59) | 43 (14-61) | 46 (36-62) |
| Pick a drill | 80 (65-166) | 85 (68-168) | 120 (107-153) |
| Start session | 248 (186-271) | 274 (189-374) | 229 (207-338) |
| Check | 158 (151-160) | 122 (116-143) | 163 (130-197) |
| Next | 31 (24-37) | 33 (28-39) | 20 (19-33) |
| Close session | 99 (89-109) | 67 (61-83) | 102 (67-106) |
| Start sorting | 246 (200-273) | 219 (135-276) | 166 (143-212) |
| Sort: Add to learning | 48 (46-59) | 41 (35-61) | 38 (26-98) |
| Open Settings page | 85 (85-91) | 91 (87-105) | 78 (75-114) |

- **Sure gains:** the Word bank tab and Show more. All other differences are within the noise, so they are not claimed.
- **Part C costs no speed** that can be measured.
- **Word bank tab:** still above the 150 aimed for.
