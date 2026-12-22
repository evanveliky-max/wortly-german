import { test, expect } from "./fixtures";
import { answerAndCheck, counter, markWords, charLeft, startSession } from "./helpers";

// Regression for the bug "progress and char don't move in Refresh known and Sort new words".
test.describe("progress bar and char move in every mode", () => {
  test("Sort new words: counter and progress bar advance", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByText("Sort new words", { exact: true }).first().click();
    await startSession(page);

    const bar = () => page.locator(".session-header [data-slot=progress-indicator]").getAttribute("style");
    const startBar = await bar();
    for (let i = 1; i <= 3; i++) {
      await page.getByRole("button", { name: "Add to learning" }).click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i} /`));
      await page.waitForTimeout(130); // the counter moves at once; a second tap within 120 ms counts as a double tap
    }
    // Rounds of 15 (SORT_ROUND_SIZE): the bar shows the round, so compare the bar value.
    expect(await bar()).not.toBe(startBar);
  });


  test("Refresh known: counter and char advance", async ({ page }) => {
    await markWords(page, "Known", 12);
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByText("Refresh known", { exact: true }).first().click();
    await startSession(page);

    const start = await charLeft(page);
    for (let i = 1; i <= 3; i++) {
      await answerAndCheck(page);
      await page.getByRole("button", { name: "Keep known" }).click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i} /`));
    }
    expect(await charLeft(page)).toBeGreaterThan(start);
  });

});
