import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, startSession } from "./helpers";
import type { Page } from "@playwright/test";

const questionText = (page: Page) =>
  page.locator(".session-window .practice-card").first().innerText();

async function playThrough(page: Page, count: number) {
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    await page
      .locator(".session-window .practice-card input:enabled, .session-window .practice-card .article-picker button:enabled")
      .first()
      .waitFor();
    seen.push(await questionText(page));
    await answerAndCheck(page);
    await nextButton(page).click();
  }
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  return seen;
}

test.describe("Practice this list again", () => {
  test("starts a fresh session that never repeats the previous order", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    let previous = await playThrough(page, 3);
    for (let run = 0; run < 4; run++) {
      await page.getByRole("button", { name: "Practice this list again" }).click();
      const order = await playThrough(page, 3);
      order.forEach((text, i) => expect(text).not.toBe(previous[i]));
      previous = order;
    }
  });

  test("Smart mix gives the word a different exercise than last time", async ({ page }) => {
    await markWords(page, "Learning", 1);
    await page.locator("[data-tour=mode-smart]").click();
    await startSession(page);
    let previous = (await playThrough(page, 1))[0];
    for (let run = 0; run < 2; run++) {
      await page.getByRole("button", { name: "Practice this list again" }).click();
      const now = (await playThrough(page, 1))[0];
      expect(now).not.toBe(previous);
      previous = now;
    }
  });
});
