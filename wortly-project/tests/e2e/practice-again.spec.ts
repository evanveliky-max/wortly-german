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

  test("Smart mix: a word with one exercise left does not get it again after Reset session", async ({ page }) => {
    await markWords(page, "Learning", 1);
    // two of its three exercises are passed; the reset used to bring the third back every time
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const progress = JSON.parse(localStorage.getItem("wortly-progress-v4")!);
      for (const item of Object.values<{ status: string; passed: object }>(progress))
        if (item.status === "learning") item.passed = { meaning: true, recall: true, forms: false, conjugation: false };
      localStorage.setItem("wortly-progress-v4", JSON.stringify(progress));
    });
    await page.reload();
    await page.locator("[data-tour=mode-smart]").click();
    await startSession(page);
    let previous = await questionText(page);
    for (let run = 0; run < 4; run++) {
      await page.locator(".session-header .session-progress-actions button").last().click();
      await page.getByRole("menuitem", { name: "Reset session" }).click();
      await page.waitForTimeout(300);
      const now = await questionText(page);
      expect(now).not.toBe(previous);
      previous = now;
    }
  });

  test("Refresh known keeps its round when an untouched session is dropped", async ({ page }) => {
    await markWords(page, "Known", 1);
    await chooseMode(page, "Refresh known");
    await startSession(page);
    const first = (await playThrough(page, 1))[0];
    await page.getByRole("button", { name: "Refresh again" }).click();
    const second = await questionText(page);
    expect(second).not.toBe(first);
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "Close session" }).click();
    // a status change drops the session with nothing answered
    await page.getByRole("tab", { name: "Word bank" }).click();
    await page.locator(".card-status-button").nth(5).click();
    await page.getByRole("menuitem", { name: "Learning" }).click();
    await page.waitForTimeout(600);
    await page.getByRole("tab", { name: "Practice" }).click();
    await chooseMode(page, "Refresh known");
    await startSession(page);
    expect(await questionText(page)).toBe(second);
  });
});
