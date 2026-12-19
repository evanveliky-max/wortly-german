# Word pictures plan

Status: **built 2026-12-19** (phases 1 to 4; the manual iPhone check is still open). One change from the plan below: drill questions show no picture before Check in any mode (not only Meaning), to keep the question screen as it was; the picture shows in the result line. CSS block is `v25` (`v24` was taken).

Earlier status: approved direction. Owner (2026-12-19): emoji for built-in words, own photos in Add/Edit word. svgrepo, SVG files, SVG upload and image links were considered and dropped.

## Decisions

| # | Decision |
|---|---|
| D1 | Built-in words get an **emoji character** where one clearly fits (expected 400 to 500 of 698). Abstract grammar words ("aber", "weil", "doch") get none rather than a confusing one. |
| D2 | Emoji are plain text: no files, no licences, almost no size. They look like the device's own emoji (Apple emoji on the owner's iPhone). |
| D3 | Shown on the Sort new words card, the result after Check (every mode), the Word bank row (small) and the word dialog. |
| D4 | Meaning mode (German to English): hidden **before Check**, shown in the result, because the picture would give the answer away. Other modes show it from the start. |
| D5 | Own photo on custom words **and** built-in words (same dialog). An own photo replaces the emoji. |
| D6 | Own pictures are **photos only** (no SVG upload): no script-injection risk. |
| D7 | No Settings toggle (rule 4). Rollback constant `WORD_PICTURES_ENABLED`. |

## Phase 1: emoji for built-in words

Areas: new `app/word-emoji.ts`, new `components/word-picture.tsx`, `SortWordBody`, result block, Word bank row, word dialog, CSS block `v24`.

1. Constant `WORD_PICTURES_ENABLED = true` at the top of `app/page.tsx` (also in AGENTS.md "Constants").
2. `app/word-emoji.ts`: `export const WORD_EMOJI: Record<string, string>`, word id to one emoji. Filled topic by topic. Words with no good emoji are simply left out.
3. `WordPicture({ word, size, hidden })`: own photo first (phase 2), then emoji, else nothing (no empty box). `aria-hidden` (the word is the label), no animation (mascot rules).
4. Show it in the D3 places, respecting D4.
5. CSS `/* v24 word pictures */`: emoji about 56 px on the card, smaller in compact mode (`session-short`), about 24 px in the Word bank. Check/Next must stay visible at 332 px height; shrink or hide in `session-short` if needed.
6. Review sheet: a dev-only page or script output listing every word with its emoji, shown to the owner before shipping.

## Phase 2: own photo in Add / Edit word

Areas: word dialog (around `page.tsx:4460`), save handler (around `page.tsx:2925`), delete word, backup.

1. Dialog field "Picture": preview, **Choose photo** (`<input type="file" accept="image/*">`; iPhone offers Photo Library, Take Photo, Files), **Remove photo**. All new strings in `UI_UK`.
2. `lib/picture.ts`: draw to a canvas, max 256 px long side, encode WebP, fall back to JPEG 0.8 if the browser returns PNG. Target under 40 KB. Reject non-images and files over 15 MB with a toast.
3. Storage: one key per photo, `wortly-img-v1-<wordId>` (the 240 KB per-key sync limit in `persist.ts` and the 5 MB localStorage quota rule out storing photos inside `wortly-custom-v3`). Synced by `persist.ts` automatically (`wortly-` prefix). Written only on **Save**. `QuotaExceededError`: toast "Not enough space for this photo" (plus Ukrainian).
4. Deleting a custom word or removing the photo deletes the key.
5. Backup and Restore include keys starting with `wortly-img-v1-` (`DATA_KEYS` is a fixed list, so add a prefix rule). Old backups still restore. Update `tests/unit/storage-keys.test.ts` on purpose.
6. `wortly-custom-v3` and `wortly-word-edits-v1` keep their shape: no migration.

## Phase 3: tests

Unit: every `WORD_EMOJI` key is a real word id; each value is a single emoji; `lib/picture.ts` type and size checks; backup includes picture keys and accepts old backups.

E2E (`tests/e2e/pictures.spec.ts`): emoji on the Sort card and result; Meaning mode hidden before Check and shown after; add a custom word with a PNG (`setInputFiles`), Save, shown, survives reload; Remove photo; delete word removes the key; backup, wipe, restore brings the photo back; layout tests at 332 and 700 px still pass.

Visual snapshots will change: **ask the owner before `--update-snapshots`.**

## Phase 4: docs and ship

1. `FEATURES.md` and `AGENTS.md` (files, key, constant, decisions).
2. `npx vite build`, `npm run test:all`, rollback copy of `index.html` (rule 7).
3. Manual iPhone check: Choose photo opens Photos and camera, a HEIC photo saves and shows, Check/Next reachable with the keyboard open.

## Model and effort

One session, **Opus 5.5, high effort** (fragile `page.tsx`, iOS layout, storage and backup changes).
