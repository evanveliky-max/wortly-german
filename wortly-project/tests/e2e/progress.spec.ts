import { test, expect } from "./fixtures";
import { answerAndCheck, counter, markWords, monkeyLeft, startSession } from "./helpers";

// Regression for the bug "progress and monkey don't move in Refresh known and Sort new words".
test.describe("progress bar and monkey move in every mode", () => {
  test("Sort new words: counter and progress bar advance", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByText("Sort new words", { exact: true }).first().click();
    await startSession(page);

    const bar = () => page.locator(".session-header [data-slot=progress-indicator]").getAttribute("style");
    const startBar = await bar();
    for (let i = 1; i <= 3; i++) {
      await page.getByRole("button", { name: "Reveal German" }).click();
      await page.getByRole("button", { name: "Add to learning" }).click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i} /`));
    }
    // 696 words: overall progress moves by about 0.14 % per answer, so compare the bar value.
    expect(await bar()).not.toBe(startBar);
  });


  test("Refresh known: counter and monkey advance", async ({ page }) => {
    await markWords(page, "Known", 12);
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByText("Refresh known", { exact: true }).first().click();
    await startSession(page);

    const start = await monkeyLeft(page);
    for (let i = 1; i <= 3; i++) {
      await answerAndCheck(page);
      await page.getByRole("button", { name: "Keep known" }).click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i} /`));
    }
    expect(await monkeyLeft(page)).toBeGreaterThan(start);
  });

});
