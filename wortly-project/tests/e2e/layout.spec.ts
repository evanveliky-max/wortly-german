import { test, expect } from "./fixtures";
import { answerAndCheck, bottomOf, chooseMode, markWords, nextButton, primaryCheck, startSession } from "./helpers";

// Check and Next must stay on screen in every typing mode, with and without the keyboard space (332 px).
const TYPING_MODES = ["Meaning", "Recall", "Noun forms", "Conjugation", "Past tense", "Separable verbs"];

for (const height of [332, 700]) {
  test.describe(`session layout at ${height}px`, () => {
    test.use({ viewport: { width: 393, height } });

    for (const mode of TYPING_MODES) {
      test(`${mode}: Check and Next are visible`, async ({ page }) => {
        await markWords(page, "Learning", 10);
        await chooseMode(page, mode);
        await startSession(page);
        await expect(primaryCheck(page)).toBeVisible();
        expect(await bottomOf(primaryCheck(page)), "Check bottom").toBeLessThanOrEqual(height);

        await answerAndCheck(page);
        await expect(nextButton(page)).toBeVisible();
        expect(await bottomOf(nextButton(page)), "Next bottom").toBeLessThanOrEqual(height);
      });
    }
  });
}

test("header row shares one centre line and sits outside the card", async ({ page }) => {
  await markWords(page, "Learning", 4);
  await chooseMode(page, "Meaning");
  await startSession(page);

  expect(await page.locator(".practice-card .session-header").count()).toBe(0);
  const centres = await page.evaluate(() => {
    const mid = (el: Element | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    return {
      close: mid(document.querySelector(".session-window .session-close")),
      bar: mid(document.querySelector(".session-window .progress-run")),
      counter: mid(document.querySelector(".session-progress-actions strong")),
      menu: mid(document.querySelector(".session-window .practice-word-menu-trigger")),
    };
  });
  for (const [name, value] of Object.entries(centres)) expect(value, name).not.toBeNull();
  const values = Object.values(centres) as number[];
  expect(Math.max(...values) - Math.min(...values), JSON.stringify(centres)).toBeLessThanOrEqual(3);
});
