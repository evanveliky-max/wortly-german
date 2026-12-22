import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, counter, markWords, nextButton, startSession } from "./helpers";
import type { Page } from "@playwright/test";

// Mark one more word in the Word bank (card number `index`) without reloading the page.
async function markOneMore(page: Page, index: number, status: "Learning" | "Known") {
  await page.getByRole("tab", { name: "Word bank" }).click();
  await page.locator(".card-status-button").nth(index).click();
  await page.getByRole("menuitem", { name: status }).click();
  await page.getByRole("tab", { name: "Practice" }).click();
}

const closeSession = (page: Page) =>
  page.getByRole("button", { name: "Close session" }).first().click();

test.describe("status changes and saved sessions", () => {
  test("a session not started yet is rebuilt when a word's status changes", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 3");
    await closeSession(page);

    await markOneMore(page, 3, "Learning");
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 4");
  });

  test("a started session keeps its words", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await answerAndCheck(page);
    await nextButton(page).click();
    await expect(counter(page)).toHaveText("1 / 3");
    await closeSession(page);

    await markOneMore(page, 3, "Learning");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(counter(page)).toHaveText("1 / 3");
  });
});

test.describe("Add to practice", () => {
  test("offered for a Learning word, with Move to known", async ({ page }) => {
    await markWords(page, "Learning", 1);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await answerAndCheck(page);
    await expect(page.locator(".session-window [data-result].retry")).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to practice" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Move to known" })).toBeVisible();
    // Add to practice on the left, Move to known on the right (owner, 2026-12-22).
    const left = async (name: string) => (await page.getByRole("button", { name }).boundingBox())!.x;
    expect(await left("Add to practice")).toBeLessThan(await left("Move to known"));
  });

  test("offered for a Known word", async ({ page }) => {
    await markWords(page, "Known", 1);
    await page.getByText("Refresh known", { exact: true }).first().click();
    await startSession(page);
    await answerAndCheck(page);
    await expect(page.locator(".session-window [data-result].retry")).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to practice" })).toBeVisible();
  });
});
