# Notifications: plan

Goal: Wortly reminds you to practise at a time you choose, also when it is closed. Never on a day you already practised, never more than once a day, and it goes quiet by itself if you stop using the app.

Status: **plan, waiting for the owner's answers (section 3). Nothing is built.** Written 2026-12-23.

---

## 1. The short version

| Question | Answer |
|---|---|
| **Why** | Words are forgotten without repetition, and today nothing brings you back to Wortly on a day you forget it. |
| **What** | One daily reminder, with a text that fits your progress ("8 words need practice"). |
| **When** | At your time (default 19:00), only if you have not practised that day. If you stay away: days 1, 2, 3, 5, 7 and 14, then silence until you practise again. |
| **How** | The app works out the next reminders and hands them to a very small server. The server sends each one at its time through Apple's or Google's push service. |
| **Where** | iPhone: only when Wortly is on the Home Screen. Android: in Chrome directly. Not in the Claude artifact. |
| **Cost** | Expected 0: Cloudflare's free plan should be far more than enough (check in B1). |

### Three facts that shape everything

1. **A closed web app cannot wake itself up.** A server has to send the push. GitHub Pages only serves files, so Wortly needs its first small backend.
2. **On iPhone, push only works for a web app on the Home Screen** (iOS 16.4 or newer), and only after a tap on a button that asks for permission. A normal Chrome tab cannot do it.
3. **The Home Screen app has its own storage.** It opens with zero progress, even though Chrome has all of yours. **This is the biggest risk of the feature**, so moving the progress across is part of the plan (part D), not an afterthought.

### Which server

| Option | Good | Bad | |
|---|---|---|---|
| **A. Cloudflare Worker + D1 database** | Works for every user, on time (within 15 min), free plan | New account, a second thing to deploy | **Recommended** |
| B. GitHub Actions on a timer | No new account | Only for you: each phone is added by hand. Runs can be late or skipped, and GitHub stops timers after 60 quiet days in a public repo | Used only for the test in part A |
| C. Repeating calendar event | No server, works today | Comes even if you practised, text never changes | Good stopgap or plan B |
| D. OneSignal or similar | Ready-made | Outside company's code and tracking inside Wortly | No |

---

## 2. What is sent, when and why

### The rules

| Rule | Why |
|---|---|
| At most one a day, at your time | More than that gets switched off. |
| Nothing on a day you practised | The reminder has done its job. One answered or sorted word counts. |
| Times from 8:00 to 21:30 only | Never wakes anybody. |
| Days 1, 2, 3, 5, 7, 14 after the last practice, then stop | Daily messages to somebody who left are spam. Practising once starts the row again. |
| More than 3 hours late: dropped | A 19:00 reminder at midnight is worse than none. |
| No guilt, no lost streaks, no German words in the text | Calm, like the rest of the app. It also shows on the lock screen. |
| Off until you switch it on | It is your phone. |

### The texts

The first row that fits is used. The same text is not used twice in a row if another one fits.

| Fits when | English | Ukrainian |
|---|---|---|
| A session was started and not finished | Your last session is waiting. Continue where you stopped. | Ваше заняття чекає. Продовжте з того місця, де зупинилися. |
| Words in Needs practice | Words that need practice: 8. A short round is enough. | Слова, які варто повторити: 8. Достатньо короткого раунду. |
| Known words, no Refresh known for 7 days | Do you still remember them? Known words to refresh: 120. | Ще пам'ятаєте? Вивчені слова для повторення: 120. |
| Words in Learning | Words you are learning: 23. Time for a short round. | Слова, які ви вивчаєте: 23. Час для короткого раунду. |
| Otherwise | New words are waiting. Sort a few today. | На вас чекають нові слова. Розберіть кілька сьогодні. |
| Day 14, the last one | This is the last reminder for now. Practise once and they start again. | Це поки останнє нагадування. Потренуйтеся раз, і вони повернуться. |

The number stands after a colon on purpose: Ukrainian then needs no plural forms (1 слово, 2 слова, 5 слів).

### The main idea: the app plans, the server only sends

After practice the app builds a list of up to 6 ready messages and sends it to the server, replacing the old list:

```json
{ "subscription": { "endpoint": "https://web.push.apple.com/...", "keys": { "p256dh": "...", "auth": "..." } },
  "plan": [ { "at": "2026-12-24T18:00:00Z", "title": "Wortly", "body": "Words that need practice: 8. A short round is enough." } ] }
```

Why this way:
- **The numbers are always right.** Progress only changes inside the app, and then a new plan is sent.
- **"Not if you practised" needs no extra logic.** Practising replaces the plan, and the new one starts tomorrow.
- **Going quiet needs no logic either.** The list simply ends.
- **The server knows almost nothing:** no name, email, words, progress or time zone. Only the push address, the times and the texts.
- **Summer time is safe.** The phone turns 19:00 into an exact moment.

Limit to accept: practising **offline** cannot tell the server, so that day's reminder may still come.

### Not in the first version

- Word of the day, streaks, friends, weekly reports. More messages, little learning.
- "These words are due today". Wortly does not save when a word was last answered. That is a separate feature.

---

## 3. Questions for the owner

| # | Question | Suggested default |
|---|---|---|
| Q1 | Create a free Cloudflare account for the server? | Yes |
| Q2 | For every visitor, or only you? | Everyone. Nearly the same work. |
| Q3 | Will you use Wortly from a Home Screen icon instead of the Chrome tab? **Without this there are no notifications on your iPhone.** | Yes, after moving your progress |
| Q4 | A new "Reminders" group in Settings: one switch and a time? (Rule 4 needs your OK.) | Yes |
| Q5 | Default time | 19:00 |
| Q6 | Days 1, 2, 3, 5, 7, 14, then stop? | Yes. Alternative: every day for 14 days. |
| Q7 | Also offer reminders once on the end screen? | Yes, after practice on 2 different days. "Not now" asks once more after 14 days, then never. |

---

## 4. The steps

Each step is one small commit. Size: S = small, M = medium. "Owner" = needs you.

**Order:** A, B, C, D, E, F, G. Part A decides whether the rest is worth building. B and C can swap. Nothing is visible to users before F3.

### Part A: prove it on your iPhone first

**A1. Test page `public/push-test.html`** (S)
- **Why:** rule 2, never guess about device behaviour. Everything depends on the iPhone.
- **How:** a plain page, not linked from the app, with its own small manifest. It shows: opened from the Home Screen or not, push available or not, and a value saved in Chrome (to see whether the Home Screen copy has it). One button asks for permission, makes a throwaway key and offers "Copy".
- **When:** first, right after your answers.
- **Done when:** it opens on the published site.

**A2. Test sender: workflow "Send test push"** (S)
- **Why:** it answers the question without building the server.
- **How:** a manual GitHub workflow with the `web-push` package. It reads the copied text from a repository **secret**, never from an input field: this repo is public and so are its logs.
- **When:** together with A1. The workflow has to be on `main` before it can be started.
- **Done when:** it runs and reports the push service's answer.

**A3. The phone test** (S, owner)
- **Why:** the go or no-go decision.
- **How:** in Chrome on the iPhone: open the page, Share, Add to Home Screen, open it from the icon, allow, copy, save as the secret, close the app, run the workflow.
- **When:** after A1 and A2 are published.
- **Done when:** we know (1) does it arrive with the app closed and the phone locked, (2) what a tap opens, (3) is the storage really separate, (4) the exact menu names in your iOS and Chrome, (5) does it arrive without a service worker, using Apple's newer format.
- **If it fails:** stop here and use the calendar event (option C). Only two small files are lost.

**A4. Clean up** (S)
- **Why:** no test leftovers on the public site.
- **How:** delete the page, the workflow and the secret. Write the findings into this file.
- **When:** after A3. The rest starts only after a yes.

### Part B: the server

**B1. Cloudflare account** (S, owner)
- **Why:** it runs the server and its timer.
- **How:** sign up, create an API token limited to Workers and D1, save it as the GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Check the current free limits: timers, processor time per run, database writes.
- **When:** after a yes in A3.

**B2. Folder `reminder-server/` at the repo root** (S)
- **Why:** it is a separate program. Its packages must not get into the app, and the app's tests and build stay as they are.
- **How:** its own `package.json`, `wrangler.toml`, TypeScript and Vitest, plus a job in `ci.yml`. First version: only `GET /health` answering "ok".
- **When:** after B1.
- **Done when:** CI is green for both.

**B3. Database table** (S)
- **Why:** the server has to remember who gets what and when.
- **How:** one table `reminders`: `id` (hash of the push address), `endpoint`, `p256dh`, `auth`, `plan` (JSON), `next_at` (indexed), `updated_at`.
- **When:** after B2.

**B4. Save and delete** (M)
- **Why:** the only two things the app needs.
- **How:** `PUT /reminders` stores or replaces, `DELETE /reminders` removes. No accounts: the push address is long, random and known only to that phone, so it is the key.
- **Protection, because the address is public:**
  - only known push hosts are accepted (Apple, Google, Mozilla, Microsoft), otherwise anybody could make the server call any website;
  - at most 4 KB, 6 messages, 30 days ahead, short texts, one message per 12 hours;
  - browser calls only from `https://evanveliky-max.github.io`, a rate limit, and a cap on the total number of rows.
- **When:** after B3.
- **Done when:** unit tests cover each rule, one good and one bad example each.

**B5. The timer** (M)
- **Why:** this sends the reminders.
- **How:** every 15 minutes: read the rows that are due, in small groups; **first** move `next_at` to the next message, **then** send. If something breaks in between, one reminder is missing instead of arriving twice.
  - Sent with an expiry of 3 hours, so a phone that was off does not get old ones.
  - Answer 404 or 410 (app deleted, permission removed): delete the row.
  - Answer 429 or 5xx: try again on the next run, up to 3 hours.
  - Plan finished more than 30 days ago: delete the row.
- **Library:** one made for Workers (first candidate `@pushforge/builder`). The usual `web-push` package is reported not to run there. Measure the processor time, the free limit is small.
- **When:** after B4.
- **Done when:** tests with a fake clock cover due, not due, too late, gone, retry and never twice.

**B6. Keys and deployment** (M, owner starts it)
- **Why:** push services only accept signed messages, and the private key must never be seen.
- **How:** manual workflow "Deploy reminder server": tests, then deploy. On the first run it makes the key pair, stores the private key straight in Cloudflare and prints only the public one. **Never change the keys later:** every phone would have to switch reminders on again.
- **When:** after B5, merged to `main`.
- **Done when:** `/health` answers on the public address.

### Part C: make Wortly installable

**C1. Icons** (S)
- **Why:** there is only an SVG favicon. The iPhone wants a PNG, and the icon is also the picture in the notification.
- **How:** Wursti on a plain background, 180, 192 and 512 px, plus one with a wide margin for Android. Generated by a script in `tools/`, like the poses.
- **When:** any time after a yes in A3. You approve the picture.

**C2. Manifest** (S)
- **Why:** this makes the Home Screen icon open as an app instead of a bookmark.
- **How:** `public/manifest.webmanifest` (`name`, `short_name`, `id`, `start_url` and `scope` = `./`, `display: standalone`, colours, icons) and two links in `index.html`. The paths must be relative, because the site lives under `/wortly-german/`. Tried on a copy of the project: the single-file build keeps such links and copies the files into `dist/`.
- **When:** after C1.
- **Done when:** a test checks that every file named in the manifest exists in `dist/`.

**C3. Service worker `public/sw.js`** (S)
- **Why:** Android needs it to show a push, and to open Wortly on a tap.
- **How:** about 30 lines: `push` shows the message, `notificationclick` brings Wortly to the front or opens it. **It stores no files and has no `fetch` handler**, otherwise people could get stuck on an old version after a deploy.
- **The message** uses Apple's newer format (`"web_push": 8030`), which the worker can read too. One format for all phones.
- **When:** after C2. It is registered only when somebody switches reminders on.

**C4. Check the full-screen app** (M, owner)
- **Why:** without the address bar, the session window, keyboard and safe areas may behave differently. This is the most fragile part of Wortly.
- **How:** the manual iPhone checklist from `AGENTS.md`, from the icon. Also check speech, photos and **Download backup**, which may need the Share sheet there.
- **When:** after C2 is published. Fixes only for what you see, with a screenshot or recording.

### Part D: move your progress safely

**D1. Know where the app runs: `lib/install.ts`** (S)
- **Why:** each situation needs different help.
- **How:** a pure function with one answer: `ready`, `needs-install` (iPhone in a tab), `denied` or `unsupported` (Claude artifact, old iOS, browser inside another app). An iPad calls itself a Mac, so check touch points as `lib/desktop-gate.ts` does.
- **When:** after A3.
- **Done when:** unit tested for each situation.

**D2. Install guide** (M)
- **Why:** iPhones never offer to install a web app, so the steps have to be shown.
- **How:** a page like Info, `components/app/InstallPage.tsx`, with a button per step:
  1. **Download backup** (exists already);
  2. Share, then **Add to Home Screen**;
  3. open Wortly from the new icon;
  4. **Restore backup** there;
  5. from now on, use only the icon.
- **When:** after D1 and C4. Menu names come from A3.

**D3. "Bring your progress" on the first start from the icon** (M)
- **Why:** somebody who sees "0 known" thinks everything is lost.
- **How:** on an iPhone, opened from the icon, with nothing saved: a screen before the intro with **Restore backup** and **Start fresh**. It says that the progress in Chrome is still there. Its own component, because `Tutorial.tsx` is at its size limit.
- **When:** after D2.
- **Done when:** e2e test: back up, empty browser, restore, same counts.

### Part E: the logic in the app (still invisible)

**E1. Make room in `app/page.tsx`** (S)
- **Why:** it has 298 of the 300 allowed lines.
- **How:** move one existing piece out, no change in behaviour, own commit ("Splitting safely").
- **When:** before anything is added to it.

**E2. Constants and saved setting** (S)
- **Why:** a quick way back, and the choice must survive a restart.
- **How:** in `app/config.ts`: `REMINDERS_ENABLED`, the server address, the public key. New key `wortly-reminder-v1`: on or off, time, when the offer was answered, last plan sent. Not in the backup, since permission belongs to one device. Update the frozen list in `storage-keys.test.ts`.
- **When:** after B6, which gives the address and the key.

**E3. The planner: `lib/reminder-plan.ts`** (M)
- **Why:** all rules of section 2 in one place, testable without a phone.
- **How:** a pure function: current time, chosen time, last practice, word counts, history and language in, list of messages out. The last practice and unfinished sessions come from the session history Wortly already keeps, so there is no new tracking.
- **When:** after E2.
- **Done when:** tests cover: practised today, not yet today, time already passed, never practised, both summer time changes, New Year, every text in both languages, day 14.

**E4. Talking to the server: `lib/reminder-client.ts`** (M)
- **Why:** permission, subscription and sending in one file.
- **How:** `turnOn` (register the worker, ask, subscribe, send), `turnOff` (delete on the server, unsubscribe), `sync` (send the plan if it changed). A failure never disturbs practice: it is tried again at the next start.
- **Trap:** the iPhone only shows the permission question right after a tap, so nothing slow may run before it.
- **When:** after E3.

**E5. When to send a new plan: `hooks/use-reminders.ts`** (S)
- **Why:** not after every answer, but soon enough to stop today's reminder.
- **How:** at the first answer of the day, when a session closes, when the app goes to the background, at start, and when the time or language changes. Only if the plan is different.
- **When:** after E4.
- **Done when:** e2e with a fake server: a session of 15 words sends at most 3 times.

### Part F: what the user sees

**F1. "Reminders" in Settings** (M)
- **Why:** the one place to switch it on, change it and switch it off.
- **How:** a switch and a time list (8:00 to 21:30, half-hour steps), in its own component. One clear message per situation:

| Situation | Shown |
|---|---|
| Ready | "Remind me to practise" and the time |
| iPhone in a tab | "On iPhone, reminders need Wortly on your Home Screen." and **Show me how** (D2) |
| Permission refused | Where to allow it in the phone's settings |
| Server not reachable | "Could not switch reminders on. Try again later." The switch stays off. |
| Not supported | The group is hidden |

- **When:** after E5.

**F2. The offer on the end screen** (S)
- **Why:** most people never open Settings. After a finished session they already know why a reminder is useful.
- **How:** a small box under the word offers: "Remind you tomorrow at 19:00?" with **Yes** and **Not now**. The phone's own question comes only after Yes, because a refusal there is hard to undo. On an iPhone in a tab, Yes opens the install guide.
- **When it shows:** as in Q7. Never on the first day, in the middle of a session or on a round break.
- **When:** after F1.

**F3. Texts and design** (S)
- **Why:** rule 6, every text in Ukrainian too.
- **How:** `UI_UK` for the interface, a CSS block `v32`, checked at 332 and 700 px. Then set `REMINDERS_ENABLED` to true.
- **When:** last in this part. From here the feature is visible.

**F4. Tap opens the right list** (S, optional)
- **Why:** fewer taps between the reminder and practice.
- **How:** the link says which list the text was about. Practice opens with it chosen, but the session does not start by itself. It never replaces a started session and never touches the rule that a restart brings other exercises.
- **When:** only after the rest has worked for a week.

### Part G: check, publish, watch

**G1. Tests** (M)
- **Why:** the sandbox and CI cannot receive a real push, so everything around it has to be covered.
- **How:** e2e with a pretend push service: switch on, refuse, server down, switch off, offer rules, Ukrainian, the iPhone-in-a-tab message, hidden in the Claude artifact. All existing tests stay green and no screenshot changes.
- **When:** each test with its step, the full run here.

**G2. Documents** (S)
- **Why:** the README says progress is only in the browser. That stays true, but now something small leaves the phone, and people should know.
- **How:** README and a line in Settings: what the server stores, and that switching off deletes it. Update `FEATURES.md` and `AGENTS.md` (files, commands, decisions, checklist).
- **When:** in the same commits as the features.

**G3. Publish** (S, owner)
- **How:** server first, then the app with the usual Deploy workflow. Note the last good run before it.
- **When:** after G1, on a day you have time to test.

**G4. One week on your phone** (S, owner)
- **Why:** only real days show whether the rules feel right.
- **Check:** arrives within 15 minutes of your time; nothing on a day you practised; right number and language; a tap opens Wortly; phone off at 19:00 and on at 23:00 brings nothing; switching off really stops it; the row is deleted after removing the app.
- **When:** the first 7 days after G3. Adjust the time, days or texts afterwards.

**G5. Keep an eye on it** (S)
- **Why:** a broken reminder is silent, nobody would notice.
- **How:** `/health` also shows when the timer last ran and how many sends failed (numbers only). A weekly GitHub check fails, and GitHub emails you, if the timer has stopped.
- **When:** after G4. GitHub pauses this check too after 60 quiet days.

---

## 5. If something goes wrong

| Problem | Way back |
|---|---|
| Reminders are wrong or annoying | Switch the timer off in Cloudflare. All reminders stop within minutes, the app keeps working. |
| The app has a problem | `REMINDERS_ENABLED = false` and deploy, or re-run the last good Deploy. |
| The server is down | No reminders. Practice does not depend on it. |
| Progress looks lost after installing | It is still in Chrome. Restore the backup in the new app. Do not clear Chrome's data. |

## 6. What is checked and what is not

- **Checked in this repo:** no backend, manifest or service worker today; the session history has the dates the planner needs; the size limits; the build keeps relative links and copies the new files.
- **From search results only, the original pages could not be opened from the sandbox:** Apple's push rules and message format, separate Home Screen storage, the Cloudflare and GitHub limits, the push library. A3, B1 and B5 check them before anything depends on them.
- **Cannot be tested here:** a real push on an iPhone. That is why part A comes first.

Sources: [Web Push on iOS (WebKit)](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [Declarative Web Push (WebKit)](https://webkit.org/?p=16535), [separate storage (WebKit bug 181849)](https://bugs.webkit.org/show_bug.cgi?id=181849), [Workers limits](https://developers.cloudflare.com/workers/platform/limits), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [pushforge](https://github.com/draphy/pushforge), [GitHub's 60-day rule](https://docs.github.com/en/actions/reference/usage-limits-billing-and-administration).
