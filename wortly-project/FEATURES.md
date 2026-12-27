# Wortly – Feature Guide

Wortly is a flash card style app that helps you memorize Goethe A1 German vocabulary. It runs entirely in the browser (mobile-first), ships with **699 built-in words** (plus any you add yourself) and tracks your progress per word. The interface is available in **English** and **Українська**.

## App layout

The header shows the Wortly logo and tagline ("Goethe A1 memory trainer"), a **settings** (gear) menu and a **+** button to add your own words. Below it, two main tabs:

| Tab | Purpose |
| --- | --- |
| **Practice** | Learn, drill and refresh words |
| **Word bank** | Browse, search, filter, edit and see stats |

---

## 1. Practice

### Filters
- **Category picker** – inside the start card (also on the "Session complete" and empty-list cards): a searchable dropdown ("Search categories") that limits practice to one word group, with word counts. Examples: All words (699), Everyday actions (87), Everyday communication (131), Grammar helpers (70), Modal verbs (7), People (56), Home (35), and more. Each word is in the category of its meaning (Milch in Food & drink, Bruder in People, gestern in Time & calendar).
- **Status picker** – inside the start card under the Category picker (same cards), for Smart mix and drills; choose which words to practice: **Learning**, **Needs practice**, or **Known**.

### Modes
Three mode buttons sit above the start card:

#### Sort new words
- Shows only words you haven't sorted yet (e.g. "494 words") with a progress bar and counter (e.g. 485 / 494).
- **Continue** resumes where you left off. **Reset session** under it (every mode, Refresh known included) starts the list over from the words it has now, without opening the session.
- Words are presented as a swipeable card deck in random order each session, so you decide whether you know each word or need to practice it.
- **Pictures:** the card shows the word's picture above it: a built-in emoji (about 570 of the 699 words, e.g. 🍎 for der Apfel; abstract words like aber or weil have none) or your own photo.
- **Rounds of 15:** the start card shows "Round 1 of 47"; in the session the bar and counter show the current round (e.g. 7 / 15). After each round a short break screen shows "Round 1 done", how many words were added to learning and skipped, how many rounds are left (e.g. "3 rounds left"), and **Next round** or **Done**. A list of 15 words or fewer (e.g. Modal verbs) is one round. To sort one topic only, pick it in the Category picker.

#### Smart mix
- A session built from the words matching the selected status (e.g. "Needs practice – 23 words").
- **Start session** begins; when finished you get a **Session complete** screen with **Done** as the big button and **Practice this list again** as the quiet one under it (Refresh known: **Done**, then **Refresh again**). After you close it, the start card shows **Session complete** with **Start session** (in every mode, Refresh known included), which starts the list over the same way. The number of words on that card is what the next session will have: words you moved to Known or to practice on the stats screen are already gone from it, and when none is left the card says there is nothing to practice. In Sort new words the end screen's second button is also **Start session**.
- **Practice this list again** (and **Reset session** in the "..." menu or on the start card) starts the list over as a fresh session that does not repeat the last one: no word comes at the same place as last time (so the first question is always different), the words of the last session's first round move to the end, and in Smart mix each word gets the next of its exercise types instead of the same one, whether the last answers were right or wrong.
- **Rounds of 15** (Smart mix, every drill and Refresh known too): the start card shows "Round 1 of 4" and the bar and counter show the current round. After each round a break screen shows "Round 1 done" with that round's results (Answered, Correct, With mistakes, Accuracy), how many rounds are left, and **Next round** or **Done**; the keyboard closes on the break and opens again with Next round. The complete screen shows the results of the whole session, as before. Round results are kept when you close the session or reload. A list of 15 words or fewer is one round.

#### More drills
A menu ("Choose a drill") with focused exercises:
- **Refresh known** – the first item, tinted light green (see section 2)
- **Meaning** – German ↔ English meaning
- **Recall** – recall the word
- **Noun forms** – pick the article (**der / die / das**) and type the plural form
- **Conjugation** – verb conjugation
- **Past tense** – past-tense forms
- **Separable verbs** – separable-verb practice

Typed answers never need special characters: "cafe" counts for Café, "email" for E-Mail, "oclock" for o'clock, "Eltern" for Eltern (pl.). Umlauts can be typed as ae, oe, ue and ß as ss, but not left out (tur is not Tür).

### In-session screen
- Close (**✕**) button, a progress bar with a pixel sausage mascot on it (it stands still, runs along the bar after each answered word and hops and waves on a perfect answer; it celebrates on the complete screen), a streak flame, and a counter (e.g. 0 / 23).
- Example (Noun forms): the word "Hausfrau" with its English meaning "housewife", three colour-coded article buttons (der – blue, die – red, das – grey), a **Plural** text field, **Skip word**, and a **Check** button that enables once you answer.
- After **Check** the question is replaced by one plain word card: picture, the German word with its article colour and speaker, the meaning, and the form the drill asked for (plural in Noun forms, the Perfekt form, the full separable sentence). Below a thin line, your answer as small tags: green with a tick when right, red with a cross when wrong; the picked article is the first tag (Recall of a noun, Noun forms). Conjugation and Past of sein / haben show one row per person: the correct form, then a tick or your wrong answer in red. No verdict text, no tip. The buttons (**Next**, and Add to practice / Move to known / Keep known when they apply) are pinned to the bottom of the screen in every drill, with the big green **Next** on top and the other buttons under it; the on-screen keyboard closes when the result shows and opens again with Next. On a short screen the card scrolls so they stay in view. Drill questions show no picture before Check, so it never gives the answer away (in Meaning a picture of an apple would say "apple").
- On a **Learning** word the result always offers **Add to practice** (to Needs practice, left) and **Move to known** (right), right or wrong. On a **Known** word, **Add to practice** appears after a wrong answer. Words already in Needs practice get no Add to practice.
- **Ready for Known:** when every exercise available for a Learning or Needs practice word has been answered correctly 5 times (in total; change the number in Settings), the stats after a round or session list the word and offer **Known** for one word or **Move all to known**. Nothing moves without a tap; a word you leave is offered again after its next round. Exercises are all drills the word can appear in: a noun with a plural needs Meaning, Recall and Noun forms; a verb needs Meaning, Recall, Conjugation and, where it has them, Past tense and Separable verbs. Moving a word back to Learning or Needs practice starts its count again.
- **Back to practice:** the other way round. When a Known word has collected 5 mistakes since it became Known (all exercises together; change the number in Settings), the stats after a round or session, Refresh known included, list it and offer **Practice** for one word or **Move all to practice**, which moves it to Needs practice. Nothing moves without a tap; a word you leave is offered again.
- **Fresh sessions stay current:** when a word's status changes (in the Word bank or in a session), every session you have not started yet (nothing answered) is rebuilt from the current list, so a word you just moved away no longer shows up in its old list. Sessions you already started keep their words.
- Tapping the speaker to hear the word keeps the keyboard open.
- Answers are checked automatically; the app includes pixel-art effects and a streak indicator for motivation (animations can be turned off in settings).

---

## 2. Refresh known
The first item of the **More drills** menu; the third mode button then shows "Refresh known". Reviews words you've already learned (e.g. "237 words") so they don't fade from memory. Supports the category filter and a **Start session** button.

---

## 3. Word bank

A full browsable list of all vocabulary.

### Browse & filter
- **Category** dropdown ("Choose a word group").
- **Search** by word, meaning, or example sentence.
- **Status filter** (All statuses) and **Type filter** (All types, e.g. noun, verb, pronoun).
- **Accuracy** filter to find words by how well you answer them.
- **Copy list** – copies the currently filtered words (e.g. "Copy list (701)") to the clipboard.

### Overall learning stats
A progress card showing:
- Studied count (e.g. 278 / 701) with a progress bar
- **Known**, **Learning**, **Needs practice**, **New** counts
- Total **answers** and overall **accuracy** (%)
- **View history** button for past activity

### Word cards
Each word is a card with:
- Word type badge (e.g. Pronoun), the German word with its picture (emoji or your own photo), and English meaning
- A **speaker** button to hear the pronunciation
- An **edit** (pencil) button
- Collapsible **Learning help** (memory tip / hint). Every built-in word has a learning tip in English and Ukrainian (word family, article rule, opposite, case, typical phrase); it also shows on the Sort new words card.
- Stats: **attempts**, **mistakes**, **accuracy %**
- A status chip (New / Learning / Needs practice / Known) you can tap to change manually

### Edit word
Opens a form to update:
- **Status**, **Word type**
- **German** word and **English meaning**
- **Hint** (optional) – shown before you answer. 117 built-in words that share or nearly share an English meaning (Arzt / Doktor, kennen / wissen, legen / stellen...) come with a built-in hint, shown in **Recall** only (it would give the answer away in Meaning). The form starts with it; change it to make your own hint (shown in every drill), or clear it to go back to the built-in one.
- Words with two meanings are two cards: **die Bank** (bank, plural Banken / bench, plural Bänke) and **sein** (to be / his). In **Meaning**, where only the German word is shown, either meaning counts as correct.
- **Memory tip** (optional) – shown as help, e.g. "ihr (nom.)"
- **Photo** (optional) – **Choose photo** (on iPhone: Photo Library, Take Photo or Files), **Change photo**, **Remove photo**. Your photo replaces the built-in emoji. Only kept when you tap Save. Photos only (JPG, PNG, HEIC...), no SVG.

---

## 4. Add your own word (+)
Add any noun, verb, phrase, or other word you need:
- **Word type** (Noun, verb, etc.)
- **Article** (der / die / das, for nouns)
- **German** word, **Plural** (for nouns), **English meaning**
- **Hint** (optional) and **Memory tip** (optional), e.g. "an + fangen → starts separately"
- **Photo** (optional), the same as in Edit word

Custom words join the word bank and can be practised like built-in ones.

---

## 5. Settings (gear button)
**Quick menu:** Show tutorial, Wursti jumps around, **Info** and **Other settings**, which opens the full page with the settings below. Both pages open in place of the tabs; **Back** returns to where you were.
- **Info** (its own page) – how to type ä ö ü ß without a German keyboard (ae, oe, ue, ss) and what can be left out of an answer: capital letters, accents, hyphens, apostrophes, text in brackets
- **Language** – English or Українська (Ukrainian)
- **Animations** – toggle visual effects on/off (also hides Wursti on the page)
- **Wursti jumps around** – toggle only Wursti sitting on the page (on by default; greyed out while Animations is off; other effects stay as they are)
- **Show tutorial** – replay the intro and the guided tour
- **Data safety**
  - **Download backup** – export your progress to a file
  - **Restore backup** – import a previously saved backup
- **Correct answers before Known** – how many correct answers every exercise of a word needs before the stats offer to move it to Known (1 to 20, 5 by default)
- **Mistakes before Needs practice** – how many mistakes a Known word collects before the stats offer to move it to Needs practice (1 to 20, 5 by default)

---

## 6. Intro and tutorial
- **Intro screen** on the first visit (new and existing users, once): Wursti, the pixel sausage mascot, greets you ("Hallo!", text only, no sound) and explains that Wortly is a flash card trainer for the Goethe A1 words. A second card shows how it works: sort, practice, refresh. An **EN / UK** switch sits at the top.
- **Show me around** starts the guided tour; **Skip, I'll explore** closes it for good.
- **Guided tour** (13 steps): the screen dims, the feature is highlighted and Wursti jumps next to it with a speech bubble: tabs, category picker, Sort new words, Smart mix, More drills, what happens in a session, Refresh known, Word bank search and filters, stats, word cards, Add word, Settings and backup. **Back**, **Next**, **Skip tour** (also Esc and the arrow keys). The last step offers **Sort my first words**.
- The tour never starts a real session and never changes progress. Skip or Close puts you back on the tab and mode you were on.
- Replay any time from **Settings → Show tutorial**.

## 7. Wursti on the page
- Outside a session Wursti sits on the page: at first on the top edge of the start card (or of the Word bank toolbar).
- Tap a button, tab, mode, field or word status and he crouches, jumps onto it in one arc and sits on its top edge, kicks his feet twice, then sits still. On a text field he looks down at it. Tapping the button he already sits on gives one short kick. Moving the keyboard focus with Tab moves him too.
- He never covers text or icons (if there is no free place on a button, he stays where he is), never blocks a tap and moves with the page when you scroll.
- He is hidden in a session (and back on his spot after it), during the intro and the tour.
- **Settings → Wursti jumps around** off hides only him. **Settings → Animations** off (or the device's reduced motion setting) hides him too, and the item is greyed out then.

---

## Word statuses

| Status | Meaning |
| --- | --- |
| **New** | Not sorted/studied yet |
| **Learning** | Currently being learned |
| **Needs practice** | You struggled with it; prioritised in Smart mix |
| **Known** | You know it; reviewed in Refresh known |

## Phones only (GitHub Pages)
On the public GitHub Pages site, a computer does not get the app. It shows **"Wortly is made for phones"** with Wursti, a QR code to open the site on a phone, and the link. Phones and tablets get the app as usual, and so does the Claude artifact. Adding `?desktop=1` to the address opens the app on a computer anyway (remembered in that browser; `?desktop=0` turns the screen back on).

## Data & privacy
All progress, custom words, photos (shrunk to at most 256 px, one storage entry each, included in backups) and language preference are stored locally in the browser (`localStorage`). Nothing is sent to a server, and progress is not shared across devices — use **Download backup / Restore backup** to move it.
