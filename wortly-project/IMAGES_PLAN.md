# Word pictures plan

Status: **plan only, waiting for the owner's approval** (AGENTS.md rule 3). Nothing is built yet.

Goal:
1. A small picture (SVG icon) for the built-in words, taken from svgrepo.com.
2. In the Add word / Edit word dialog, the user can attach their own picture (SVG or photo/image).

## Facts that shape the plan

- The build is **one file** (`dist/index.html`, about 1 MB today). Every built-in icon gets inlined into it.
  700 icons at 1 to 3 KB each would add 0.7 to 2 MB, so icons must be minified and kept simple.
- 698 built-in words: 337 nouns, the rest verbs, pronouns, prepositions, conjunctions, phrases.
  Many grammar words ("aber", "weil", "doch", "es", "zu") have no meaningful picture.
- svgrepo.com has no official bulk API. Each icon has **its own licence** (CC0, MIT, Apache, CC BY, ...).
  We must record source and licence per icon and show attribution where a licence requires it.
- svgrepo.com is **not reachable from the current cloud session** (network allowlist). The implementing
  session needs `www.svgrepo.com` allowed (one approval card), or the owner downloads a collection by hand.
- `persist.ts` skips any localStorage value of 240 000 characters or more, and localStorage is about 5 MB in total.
  So user pictures must **not** go inside `wortly-custom-v3`; each gets its own small key.
- Rendering user-uploaded SVG inline would allow script injection. User SVGs are only ever drawn with `<img src="data:...">`.

## Decisions for the owner (answer before phase 1)

| # | Question | Recommendation |
|---|---|---|
| D1 | Which words get a built-in picture? | Every word where a picture really helps (all nouns, most verbs, adjectives, numbers, colours, weather, time words). Grammar words with no clear picture get none rather than a confusing one. Expect roughly 450 to 550 of 698. |
| D2 | Icon style | One consistent style: a single monochrome line or flat collection, coloured with `currentColor` so it matches the theme and stays small. Mixed styles from many collections look messy. |
| D3 | Where does the picture show? | Sort new words card, the result after Check (every mode), Word bank row (small thumbnail) and the word dialog. |
| D4 | Meaning mode gives the answer away (the picture shows "apple" while you must type "apple"). | Hide the picture **before Check** in Meaning mode; show it in the result. In Recall (English to German) it is a fair hint and can show from the start. |
| D5 | Own picture on built-in words too, or only custom words? | Both: the Add and Edit dialogs are the same dialog, so it costs almost nothing. A user picture replaces the built-in one. |
| D6 | Settings toggle "Show pictures"? | No (rule 4). Rollback constant `WORD_PICTURES_ENABLED` instead. |

## Phase 0: preparation

1. Owner answers D1 to D6.
2. Implementing session: allow `www.svgrepo.com` in the environment (approval card) and check the site's terms for automated downloading. If bulk fetching is not allowed, download by hand: the owner picks one or two whole collections, downloads them as zip, and commits them to `assets/svgrepo-source/` (not shipped, only used by the build script).
3. Pick the collection(s) for D2. Prefer CC0 or MIT (no attribution needed in the UI). If CC BY, add an "Image credits" item in Settings (one line plus a list; needs Ukrainian strings).
4. Keep a rollback copy of the shipped `index.html` (rule 7).

## Phase 1: picture infrastructure (no icons yet)

Areas touched: `word-data.ts` type, new `components/word-picture.tsx`, `SortWordBody`, result block, Word bank row, word dialog, CSS block `v24`.

1. Add `WORD_PICTURES_ENABLED = true` to the constants at the top of `app/page.tsx` (and to AGENTS.md "Constants").
2. New file `app/word-icons.generated.ts` (written by a script in phase 3): `export const WORD_ICONS: Record<string, string>` mapping **word id** to minified SVG markup. Start with 3 sample entries.
3. New component `WordPicture({ word, size })` in `components/word-picture.tsx`:
   - user picture first (phase 2), then built-in icon, else render nothing (no empty box);
   - built-in SVG is trusted (checked by a unit test) and inlined so `currentColor` works;
   - user picture is always `<img alt="" decoding="async">` from a data URL;
   - fixed square size, no animation (mascot rules: still, no distraction), `aria-hidden` because the word itself is the label.
4. Show it in the places chosen in D3, respecting D4 (pass a `hidden` flag from the Meaning mode question state).
5. CSS block `/* v24 word pictures */` at the end of `globals.css`: size 72 px on the card, 56 px in compact session mode (`session-short`), 28 px in the Word bank; colour from the gender colour on nouns or the normal text colour. Check the layout tests still see Check/Next at 332 px height; if the picture pushes them off screen, shrink or hide it in `session-short`.

## Phase 2: own picture in Add / Edit word

Areas touched: word dialog (around `page.tsx:4460`), save handler (around `page.tsx:2925`), delete word, backup.

1. Dialog: new field "Picture" with a preview, **Choose picture** button (`<input type="file" accept="image/*,.svg">`; on iPhone this offers Photo Library, Take Photo, Files) and **Remove picture**. All new strings in `UI_UK`.
2. Processing in a new pure helper `lib/picture.ts` (unit tested where possible):
   - raster (png, jpg, heic converted by iOS, webp, gif): draw to a canvas, scale to max 256 px on the long side, encode WebP; if the browser returns PNG instead (old Safari), fall back to JPEG quality 0.8. Target under 40 KB.
   - SVG: read as text, reject over 100 KB, strip `<script>`, `<foreignObject>`, `on*=` attributes and external `href`s, store as `data:image/svg+xml;base64,...`. Still only drawn with `<img>`.
   - reject other types and files over 10 MB before reading, with a toast.
3. Storage: one key per picture, `wortly-img-v1-<wordId>` (fits the 240 KB sync limit, synced by `persist.ts` automatically because it starts with `wortly-`). Write it only on **Save**, not on choose, so Cancel leaves nothing behind. Catch `QuotaExceededError` and show "Not enough space for this picture" (plus Ukrainian).
4. Deleting a custom word also deletes its picture key. Removing the picture deletes the key.
5. Backup: `DATA_KEYS` is a fixed list, so extend `createBackupPayload` and restore to also include keys starting with `wortly-img-v1-`. Old backups without pictures must still restore (they simply have none). Update `tests/unit/storage-keys.test.ts` (frozen key list) with the new prefix on purpose.
6. No change to the shape of `wortly-custom-v3` or `wortly-word-edits-v1`, so no migration is needed.

## Phase 3: built-in icons from svgrepo

1. Mapping sheet `tools/word-icons.csv`: `wordId, german, meaning, svgrepoUrl, collection, licence, author`. Built in batches by topic (Food & drink, Home, People, ...), about 50 words per batch. Words with no good picture are listed with an empty URL on purpose (so the test can tell "decided: none" from "forgotten").
2. Script `tools/build-word-icons.mjs`:
   - reads the CSV and the downloaded SVGs from `assets/svgrepo-source/`;
   - runs SVGO (add `svgo` as a dev dependency): remove metadata, comments, ids, fixed width/height, replace fill/stroke colours with `currentColor`, round numbers to 1 decimal;
   - rejects anything with `<script>`, `<foreignObject>`, `on*=`, `<image>` or external links;
   - writes `app/word-icons.generated.ts` and `assets/word-icons/CREDITS.json` (id, source URL, licence, author);
   - prints the total size; fails if it exceeds the budget (proposal: 600 KB for all icons).
3. Visual check: the script also writes `tools/icon-sheet.html` (every word with its icon in a grid) to review in a browser and to show the owner before shipping. Fix bad picks in the CSV and rerun.
4. If any icon is CC BY: Settings item "Image credits" listing them (Ukrainian strings too).

## Phase 4: tests

Unit (`tests/unit/word-pictures.test.ts`):
- every key in `WORD_ICONS` is a real word id; every word id in the CSV exists;
- every icon passes the safety check (no script, foreignObject, event attributes, external refs) and uses `currentColor`;
- every icon has a credits entry with a licence;
- total size under budget;
- `lib/picture.ts`: SVG sanitizer strips the dangerous parts; type and size rejection.

E2E (`tests/e2e/pictures.spec.ts`):
- a built-in noun shows its picture on the Sort card and in the result;
- Meaning mode: picture hidden before Check, shown after (D4);
- add a custom word with a PNG and with an SVG (`setInputFiles`): preview, Save, picture on the card, survives reload;
- Remove picture; delete word removes the key;
- backup with a picture, wipe, restore, picture is back; an old backup without pictures still restores;
- an SVG containing `<script>` does not run (no page error, `fixtures.ts` already fails on one);
- layout tests at 332 px and 700 px still pass with pictures shown.

Visual snapshots (`tests/e2e/visual.spec.ts`) will change because the cards now have pictures. **Ask the owner before running `--update-snapshots`.**

## Phase 5: docs and ship

1. `FEATURES.md`: pictures on words, where they show, own picture in the dialog, credits if any.
2. `AGENTS.md`: new files, the `wortly-img-v1-<id>` key, the constant, the build script, decisions D1 to D6, the trap "never inline user SVG".
3. `npx vite build`, check the new `dist/index.html` size (report it), `npm run test:all`.
4. Manual iPhone checks (cannot be automated): Choose picture opens Photo Library and camera; a HEIC photo saves and shows; layout with keyboard open still shows Check/Next; the page does not feel slower to load.
5. Report what was verified and what was not.

## Recommended model and effort

| Work | Model | Effort | Why |
|---|---|---|---|
| Phases 1, 2, 4, 5 (code, storage, backup, tests) | **Opus 5.5** | **high** | 5000-line `page.tsx`, fragile session layout and iOS keyboard, localStorage and backup changes where a mistake loses user data, security of uploaded SVG. |
| Phase 3 icon picking (mapping 700 words to icons) | Sonnet 5.5 | medium | Repetitive judgement in batches, cheaper; the review sheet and the unit tests catch mistakes. Opus 5.5 at medium is fine too if one session should do everything. |

Simplest option: one **Opus 5.5, high effort** session for the whole plan, phase by phase, with the owner checking the icon sheet after phase 3.
