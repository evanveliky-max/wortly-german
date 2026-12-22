import { test, expect } from "./fixtures";
import { chooseMode, startSession } from "./helpers";
import type { Page } from "@playwright/test";

// Mark only the word found by `query` as Learning, so the session has exactly that word.
async function learnOnly(page: Page, query: string) {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word bank" }).click();
  await page.getByPlaceholder("Search word, meaning, or example").fill(query);
  // The list follows the search a moment later: wait for the found word, or the menu opens on a card that is about to go.
  await expect(page.locator(".word-card").first()).toContainText(query);
  await page.locator(".card-status-button").first().click();
  await page.getByRole("menuitem", { name: "Learning" }).click();
  await page.getByRole("tab", { name: "Practice" }).click();
}

test.describe("built-in hints", () => {
  test("Recall shows the built-in hint for a word with a shared English meaning", async ({ page }) => {
    await learnOnly(page, "Arzt");
    await chooseMode(page, "Recall");
    await startSession(page);
    await expect(page.locator(".session-window h1")).toHaveText("doctor");
    await expect(page.locator(".session-window .hint-box")).toContainText("physician, the usual word");
  });

  test("Recall tells das Apartment and die Wohnung apart", async ({ page }) => {
    for (const [query, meaning, hint] of [["Seit wann haben Sie diese Wohnung", "flat", "the usual word"], ["Apartment", "apartment", "loanword"]]) {
      await page.goto("/");
      await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k !== "wortly-tutorial-v1") localStorage.removeItem(k); });
      await learnOnly(page, query);
      await chooseMode(page, "Recall");
      await startSession(page);
      await expect(page.locator(".session-window h1")).toHaveText(meaning);
      await expect(page.locator(".session-window .hint-box")).toContainText(hint);
      await page.getByRole("button", { name: "Close session" }).first().click();
    }
  });

  test("Meaning does not show the built-in hint (it would give the answer away)", async ({ page }) => {
    await learnOnly(page, "Arzt");
    await chooseMode(page, "Meaning");
    await startSession(page);
    await expect(page.locator(".session-window .practice-card")).toBeVisible();
    await expect(page.locator(".session-window .hint-box")).toHaveCount(0);
  });

  test("Meaning accepts either meaning of a split word (die Bank: bench entry, answer bank)", async ({ page }) => {
    await learnOnly(page, "bench");
    await chooseMode(page, "Meaning");
    await startSession(page);
    await page.locator(".session-window .answer-input input").fill("bank");
    await page.locator(".session-window .practice-card .primary-action").first().click();
    await expect(page.locator(".session-window [data-result].perfect")).toBeVisible();
  });
});
