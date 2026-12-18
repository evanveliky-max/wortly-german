# Wursti perch: plan

Goal: outside a session, Wursti jumps onto the element the user just tapped or focused and sits on its top edge. With Animations off (Settings or reduced motion) the feature is off completely: Wursti is not drawn at all.

Status: **built (2026-12-18)** with the owner's defaults for Q1-Q5. Deviations from the plan below:
- A4: the existing tests run with the perch on (it never takes taps and is not drawn with Animations off, so no fixture switch was needed).
- C4: today's phone layout has no sideways strip around the modes (the old `aside` overflow rule no longer applies); the clip check covers any clipping ancestor and the e2e test builds a strip to prove it. No IntersectionObserver: the check runs in the normal re-measure.
- C5: the free-spot check allows his body over empty padding of other controls; only text, icons, pictures, input fields and pinned bars count as taken. Probes follow his outline (narrow hat).
- Home spots: start card, the empty-state card and the Word bank toolbar (`data-perch-home`). After a tab switch removes his element he drops onto the home spot of the new tab.

---

## 0. Suggestions and fixes to the idea

1. **"Focused" on iPhone needs a wider meaning.** iPhone browsers (Chrome on iOS is WebKit) do not give focus to a button when it is tapped; only text fields and selects get focus. If Wursti followed real focus only, on the owner's phone he would move only when a search field is tapped. Suggestion: follow the **last tapped interactive element** (button, tab, link, input, select, mode card, word card) **and** real keyboard focus (Tab key on a computer). Both are user actions, so this matches the mascot rules.
2. **Mascot rules check** (AGENTS.md, "Mascot animation rules"):
   - Still by default: yes. He sits still; he moves only right after a tap or focus change.
   - Every movement answers an action: yes, one jump per tap.
   - Short and finite: jump about 0.5 s, a short leg kick (2 swaps), then still. No `infinite`.
   - **Small: conflict.** A jump across the screen is bigger than "a few sprite pixels". It is outside sessions, so it does not compete with a word, but the rule as written does not allow it. **The owner has to confirm this exception.** To keep it calm: no jump on scroll, no reaction to typing, tapping the element he already sits on gives only a small kick.
3. **Do not cover what the user reads.** Sitting on the top edge means his body (about 30 px) hangs over whatever is above the element (mode cards and tabs are tightly stacked). Fix: a **spot finder** picks a place along the top edge where the area above is empty (checked with `document.elementsFromPoint`); if there is none, he stays where he is. He never blocks taps (`pointer-events: none`) in any case.
4. **Never in the way:** hidden while a session is open, during the intro and tour, and while a dialog is open. Menus (Settings, word "...") draw over him (lower z-index), so he can keep sitting on the button that opened them.
5. **No new Settings switch** (owner rule 4). The Animations item turns it off; a rollback constant `PERCH_ENABLED` at the top of `app/page.tsx` turns it off in code.
6. **No saved state.** His spot is not stored; no new `wortly-*` key (so the frozen key list test and backups are untouched).
7. **Size:** drawn at 48 px (1x of the 48x48 pose canvas) so pixels stay even; small next to buttons. 96 px would be too big for a perch.
8. **Phone layout traps** found in the CSS: the app header is `position: sticky` on phones, and the topic/mode strip (`.practice-layout aside`) scrolls sideways (`overflow-x: auto`). Both need special handling (step 2.4), or he would float away from his element.

Open questions for the owner (each has a suggested default):

| # | Question | Suggested default |
|---|---|---|
| Q1 | Follow taps too, not only real focus (see 0.1)? | Yes |
| Q2 | Allow the jump as an exception to "Small"? | Yes, outside sessions only |
| Q3 | Where does he sit before the first tap? | On the top edge of the start card (`session-start`), still. Alternative: hidden until the first tap. |
| Q4 | Tap on the element he already sits on? | Short leg kick (`sit-2`, 2 swaps). Alternative: nothing. |
| Q5 | Which tab/screens? | Practice and Word bank tabs, all outside a session. |

---

## 1. Behaviour spec

- **Trigger:** `pointerup` on an interactive element (closest `button, a, input, select, textarea, [role=tab], [role=combobox], [data-perch]`), or `focusin` that came from the keyboard (`:focus-visible`). Ignored inside `.session-window`, `.tut-intro`, `.tut-tour`, `[role=dialog]`, `[role=menu]`, toasts, and on elements narrower than 24 px.
- **Target spot:** top edge of the element, near its right end (8 px in from the corner), or the left end when the right is not free (spot finder, 0.3). Seat line = pose canvas row 39 (see section 3), so the bottom of his lederhosen is on the edge and his feet hang over the element by about 6 px.
- **Jump (Animations on):** `crouch` 80 ms, then `jump` along an arc 320-420 ms (height grows with distance, max 60 px), `crouch` 80 ms on landing, then `sit`, then `sit-2`/`sit` swap 2 times (0.5 s), then still in `sit`.
- **Old spot off screen** (user scrolled): he does not fly in from far away; he drops onto the target from 40 px above (`jump`, then `crouch`, `sit`).
- **Rapid taps:** a new tap cancels the running jump and starts from where he is on screen right now (no snapping back).
- **Element moves or changes size** (layout change, tab switch, list filter): he moves with it, no animation. **Element disappears** or is scrolled out of its sideways strip: he is hidden until the next tap.
- **Typing** in a field he sits on: no movement (optional static `sit-look`, looking down at the field).
- **Session opens:** hidden. Session closes: back on his last spot, no animation.
- **Animations off / reduced motion:** not drawn, no listeners attached.
- **Accessibility:** `aria-hidden`, `pointer-events: none`, never takes focus, no text (so nothing to translate).

---

## 2. Implementation steps (each line is one small commit)

### Part A: foundations, no visible change

**A1. Pure geometry module `lib/perch.ts`** + unit tests `tests/unit/perch.test.ts`.
- `perchTarget(el)`: closest eligible element or null (rules from section 1).
- `seatPoint(rect, side, size)`: left/top for the mascot box so canvas row 39 sits on `rect.top`.
- `jumpPath(from, to)`: arc height and duration from distance.
- `isEligible(rect, viewport)`: min width, inside viewport.
- Pure functions only, no DOM access except where passed in, like `lib/tutorial.ts`.

**A2. Rollback constant** `PERCH_ENABLED = true` at the top of `app/page.tsx`, next to `COMPACT_ON_PHONES`.

**A3. Pose types.** Add `"jump" | "sit" | "sit-look"` to `MascotPose` (`crouch` is already there). Add substitutes in `TutorialMascot.tsx`: `sit-look: ["sit"]`, `jump: ["celebrate"]`, `crouch: []`. No other change.

**A4. Test fixtures.** Add a `perch` option to `tests/e2e/fixtures.ts`, default off (sets a test-only flag in `localStorage` or uses Animations off), so the existing 53 e2e tests and the 5 visual snapshots are not affected. Run the full suite once to prove nothing changed.

### Part B: the component, drawn but static

**B1. `components/perch/Perch.tsx`**: renders `TutorialMascot` (size 48) in a layer `div.perch-layer`, `aria-hidden`, `pointer-events: none`. Props: `enabled` (Animations on, `PERCH_ENABLED`, no session, no tutorial). Returns null when disabled.

**B2. CSS block `/* v22: perch */`** in `app/globals.css`: layer and mascot positioning, `z-index` 15 (above cards, below the sticky header's 20 and below menus, dialogs and the tour), `html.fx-off .perch-layer{display:none}`.

**B3. Mount in `app/page.tsx`** next to the tutorial (one line, plus `data-perch` on the start card if Q3 = start card). Show him still at the home spot. Check by hand at 332 px and 1000 px wide.

### Part C: following taps and focus, no animation yet

**C1. Listeners** (in `Perch.tsx`): `pointerup` and `focusin` on `document` (capture), filtered by `perchTarget`. Teleport to the new spot. Detach all listeners when disabled.

**C2. Positioning layer:** the layer is `position: absolute` in page coordinates, so page scrolling moves him with the element with no JavaScript per frame (no jitter on iPhone). Re-measure on `resize`, `visualViewport.resize` and a `ResizeObserver` on the target and on `main`.

**C3. Sticky header targets** (Settings, add-word on phones): when the target has a `position: sticky` or `fixed` ancestor, switch the mascot to `position: fixed` and re-measure on scroll (rAF throttled).

**C4. Sideways strip** (`.practice-layout aside` on phones): re-measure on that container's `scroll`; hide him when the target is clipped by the strip (`IntersectionObserver` with the strip as root).

**C5. Spot finder:** sample 3 x-positions on the top edge (right end, middle, left end); a spot is free when `elementsFromPoint` at 3 points of the mascot's body box returns no text-bearing element other than page background. No free spot: stay put.

**C6. Visibility rules:** hide on session open, tutorial, open dialog (`[role=dialog][data-state=open]` present), target removed (`isConnected` false) or `display:none` after a tab switch.

### Part D: the jump

**D1. Pose sequencer:** small state machine `idle -> crouch -> jump -> land -> sit -> kick -> sit` driven by timeouts (all cleared on unmount and on a new tap).

**D2. Arc movement** with the Web Animations API on the mascot wrapper (`transform: translate` keyframes: start, peak, end; `steps` not used so the arc is smooth, but the poses swap in steps). Cancel and read the current transform when a new tap arrives (rapid taps, section 1).

**D3. Drop-in** when the old spot is off screen (section 1).

**D4. Kick** on landing and on tapping the same element again (Q4): reuse the existing `.has-f2` frame swap from CSS block v21 (`sit` + `sit-2`), 2 iterations.

**D5. Rules check:** grep the new CSS for `infinite` (must be none), total movement time under 1.2 s per tap.

### Part E: tests

**E1. Unit:** `lib/perch.ts` (seat line maths, arc, eligibility, distances).

**E2. e2e `tests/e2e/perch.spec.ts`** at 332 px and 700 px window heights, mobile and desktop widths:
- tap a mode card: after the jump, the mascot's seat line equals the card's top edge (±1 px) and it is horizontally inside the card;
- the mascot never intercepts a tap (click through it to the element under it);
- the mascot's box does not overlap any text of the tapped element;
- not present in a session; back on its spot after closing the session;
- not present with Animations off, nor with `prefers-reduced-motion: reduce`;
- not present during the intro and the tour;
- follows the page scroll (scroll, compare rects); sticky Settings button on phone width;
- sideways strip: scroll the target out of the strip, mascot hidden;
- Tab key focus moves him (desktop);
- no animation with `infinite` iteration count on `.perch-layer *` (read computed styles).

**E3. Full suite:** `npx vite build`, `npm run test:all`. Visual snapshots must not change (they run with Animations off); never `--update-snapshots` without the owner's OK.

### Part F: docs and ship

**F1. `AGENTS.md`:** files table (`lib/perch.ts`, `components/perch/`, CSS v22, new poses), "Mascot animation rules" (perch behaviour and the size exception if approved), constants (`PERCH_ENABLED`), testing table, decisions.

**F2. `FEATURES.md`:** one paragraph: Wursti sits on what you tap outside a session; Animations off hides him.

**F3. Rollback copy** of the shipped `index.html` before replacing it (owner rule 7), then rebuild the root `index.html`.

**F4. Manual iPhone checklist** (cannot be automated):
- tap tabs, mode cards, category picker, word cards: he lands on the right element;
- scroll the page with momentum: he moves with the element, no lag or jitter;
- address bar hides/shows: no jump;
- tap the bank search field: keyboard opens, he stays on the field, nothing jumps;
- sideways mode strip: scroll it, he stays on his card or hides;
- open and close a session: hidden inside, back after.

---

## 3. New poses (made)

Generated by `tools/gen-wursti-poses.py` (new function `perch_poses`), same 48x48 canvas and colours as the other poses. Rerun the script instead of editing the SVGs. Preview: `perch-poses-preview.png` (the white box shows the seat line on canvas row 39).

| Pose | File | Used for |
|---|---|---|
| `crouch` | `poses/crouch.svg` | squash before the jump and on landing (body 2 px lower, eyes squeezed) |
| `jump` | `poses/jump.svg` | in the air: both arms up, legs pulled up, mouth open |
| `sit` | `poses/sit.svg` | sitting on the edge: hands on the edge, knees toward the viewer, shoes turned out |
| `sit-2` | `poses/sit-2.svg` | second frame of `sit`: right foot kicked out (2 swaps on landing) |
| `sit-look` | `poses/sit-look.svg` | optional: sitting and looking down (on a text field) |

**Spec for the sitting poses:** feet bottom on canvas row 44, **seat line canvas row 39**: the element's top edge goes there. In page pixels at size 48: `mascotTop = rect.top - 39`.

Ideas for later (not made, ask first): `peek` (looking over the edge when the element is tiny), `dangle` (hanging from the edge by the hands, for elements at the very top of the screen where there is no room to sit).
