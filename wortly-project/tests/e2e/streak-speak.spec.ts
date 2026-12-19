import { test, expect } from "./fixtures";
import { chooseMode, markWords, nextButton, primaryCheck, startSession, waitForScrollEnd } from "./helpers";
import { GOETHE_WORDS } from "../../app/word-data";
import type { Page } from "@playwright/test";

const label = (w: (typeof GOETHE_WORDS)[number]) =>
  w.kind === "noun" && w.article ? `${w.article} ${w.german}` : w.german;

// Meaning drill: read the German word on the card and type its English meaning.
async function answerRight(page: Page) {
  const field = page.locator(".session-window .practice-card input:enabled").first();
  await field.waitFor({ timeout: 5000 });
  const shown = (await page.locator(".session-window .practice-card h2").first().innerText()).trim();
  const word = GOETHE_WORDS.find((w) => label(w) === shown);
  expect(word, `word for "${shown}"`).toBeTruthy();
  await field.fill(word!.meaning.split(/[,;/]/)[0].replace(/\(.*?\)/g, "").trim());
  await primaryCheck(page).click();
  await waitForScrollEnd(page);
}

test("the streak fire starts again with each round of 15", async ({ page }) => {
  test.setTimeout(120_000);
  await markWords(page, "Learning", 16);
  await chooseMode(page, "Meaning");
  await startSession(page);
  const streak = page.locator(".session-window .streak");
  let best = 0;
  for (let i = 0; i < 15; i++) {
    await answerRight(page);
    const n = Number((await streak.getAttribute("aria-label"))!.replace("Streak ", ""));
    best = Math.max(best, n);
    await nextButton(page).click();
  }
  expect(best, "some answers were right in a row").toBeGreaterThanOrEqual(3);
  await page.locator(".round-break").getByRole("button", { name: "Next round" }).click();
  await expect(streak).toHaveAttribute("aria-label", "Streak 0");
  await expect(streak.locator("b")).toHaveCount(0);
});

test("tapping the speaker on the question keeps the answer field focused", async ({ page }) => {
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  const field = page.locator(".session-window .practice-card input").first();
  await expect(field).toBeFocused();
  await page.locator(".session-window .practice-card .speak-in-word").first().click();
  await expect(field).toBeFocused();
});
