import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { counter, startSession } from "./helpers";

// Sort new words is split into rounds of 15 (SORT_ROUND_SIZE in app/page.tsx) with a break screen between them.
async function openSort(page: Page) {
  await page.goto("/");
  await page.getByRole("tab", { name: "Practice" }).click();
  await page.getByText("Sort new words", { exact: true }).first().click();
}

// One card at a time: a tap during the fly-out animation is ignored, so wait for the counter.
async function sort(page: Page, adds: number, skips: number) {
  for (let i = 0; i < adds + skips; i++) {
    const before = await counter(page).innerText();
    const done = Number(before.split(" / ")[0]);
    const total = Number(before.split(" / ")[1]);
    await (i < adds
      ? page.getByRole("button", { name: "Add to learning" })
      : page.locator(".sort-actions").getByRole("button", { name: "Skip" })
    ).click();
    if (done + 1 < total) await expect(counter(page)).toHaveText(`${done + 1} / ${total}`);
    else await expect(page.locator(".round-break")).toBeVisible();
  }
}

test.describe("Sort new words: rounds", () => {
  test("round of 15, break with a summary, then the next round", async ({ page }) => {
    await openSort(page);
    await expect(page.locator(".session-start .round-info")).toHaveText(/^Round 1 of \d+$/);
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 15");

    await sort(page, 10, 4);
    await expect(counter(page)).toHaveText("14 / 15");
    await sort(page, 0, 1);

    const pause = page.locator(".round-break");
    await expect(pause).toBeVisible();
    await expect(pause.getByRole("heading")).toHaveText("Round 1 done");
    await expect(pause.locator(".round-added")).toHaveText("10 added to learning");
    await expect(pause.locator(".round-skipped")).toHaveText("5 skipped");
    await expect(page.locator(".sort-deck")).toHaveCount(0);

    await pause.getByRole("button", { name: "Next round" }).click();
    await expect(counter(page)).toHaveText("0 / 15");
    await expect(page.locator(".session-header .sr-only").nth(1)).toHaveText(/^Round 2 of \d+$/);
  });

  test("Done on the break closes the session; Continue starts the next round", async ({ page }) => {
    await openSort(page);
    await startSession(page);
    await sort(page, 15, 0);
    await page.locator(".round-break").getByRole("button", { name: "Done" }).click();
    await expect(page.locator(".session-window")).toHaveCount(0);
    await expect(page.locator(".session-start .round-info")).toHaveText(/^Round 2 of \d+$/);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(counter(page)).toHaveText("0 / 15");
    await expect(page.locator(".round-break")).toHaveCount(0);
  });

  test("closing mid-round and reloading keeps the place in the round", async ({ page }) => {
    await openSort(page);
    await startSession(page);
    await sort(page, 3, 0);
    await expect(counter(page)).toHaveText("3 / 15");
    await page.waitForTimeout(600);
    await page.reload();
    await page.getByText("Sort new words", { exact: true }).first().click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(counter(page)).toHaveText("3 / 15");
  });

  test("a topic of 15 words or fewer is one round", async ({ page }) => {
    await openSort(page);
    await page.getByRole("button", { name: /^Category:/ }).click();
    await page.getByRole("option", { name: /Modal verbs/ }).click();
    await expect(page.locator(".session-start .round-info")).toHaveCount(0);
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 7");
  });
});
