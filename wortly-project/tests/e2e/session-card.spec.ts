import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, counter, nextButton, startSession } from "./helpers";
import { GOETHE_WORDS } from "../../app/words";
import type { Page } from "@playwright/test";

// Nouns with a plural: meaning, recall and forms are all their exercises.
const nouns = GOETHE_WORDS.filter((w) => w.kind === "noun" && w.plural && w.plural !== "—" && !w.german.includes("("));
const ENOUGH = { meaning: 5, recall: 5, forms: 5 };
const card = (page: Page) => page.locator(".session-start");
const resetButton = (page: Page) => card(page).getByRole("button", { name: "Reset session" });

/** `count` words with one status; the first `offered` of them are offered for a move on the stats screens. */
async function seed(page: Page, status: "learning" | "known", count: number, offered: number) {
  const progress = Object.fromEntries(nouns.slice(0, count).map((w, i) => [w.id, {
    seen: 0, earned: 0, possible: 0, statsVersion: 2, status, known: status === "known",
    drillCorrect: i < offered ? ENOUGH : {}, knownMistakes: i < offered ? 5 : 0,
  }]));
  await page.goto("/");
  await page.evaluate((p) => localStorage.setItem("wortly-progress-v4", JSON.stringify(p)), progress);
  await page.reload();
}
async function answer(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
}

test.describe("the card counts the words of the next session", () => {
  test("Move to known on the stats screen", async ({ page }) => {
    await seed(page, "learning", 4, 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await answer(page, 4);
    await page.locator(".ready-known li button").first().click();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(card(page)).toContainText("Session complete");
    await expect(card(page)).toContainText("3 words");
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 3");
  });

  test("Move to practice on the Refresh known stats screen", async ({ page }) => {
    await seed(page, "known", 4, 3);
    await page.locator(".refresh-main-tab").click();
    await startSession(page);
    await answer(page, 4);
    await page.getByRole("button", { name: "Move all to practice (3)" }).click();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(card(page)).toContainText("1 words");
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 1");
  });

  test("no word left: the empty-list card instead of a session without words", async ({ page }) => {
    await seed(page, "learning", 2, 2);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await answer(page, 2);
    await page.getByRole("button", { name: "Move all to known (2)" }).click();
    await expect(page.locator(".session-complete .session-summary")).toBeVisible();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.locator(".empty-state")).toContainText("Nothing to practice here");
    await expect(card(page)).toHaveCount(0);
  });
});

test.describe("Reset session on the card", () => {
  test("only for a started session; starts over from the current list, also after a reload", async ({ page }) => {
    await seed(page, "learning", 4, 4);
    await chooseMode(page, "Meaning");
    await expect(resetButton(page)).toHaveCount(0);
    await startSession(page);
    await answerAndCheck(page);
    await page.getByRole("button", { name: "Move to known" }).click();
    await expect(counter(page)).toHaveText("1 / 4");
    await page.getByRole("button", { name: "Close session" }).first().click();
    await expect(card(page)).toContainText("1 / 4");
    await resetButton(page).click();
    // still on the card, with the word moved to Known gone from the list
    await expect(page.locator(".session-window")).toHaveCount(0);
    await expect(resetButton(page)).toHaveCount(0);
    await expect(card(page)).toContainText("3 words");
    await expect(card(page).locator(".session-start-progress")).toHaveCount(0);
    await page.waitForTimeout(600);
    await page.reload();
    await expect(card(page)).toContainText("3 words");
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 3");
  });

  test("Refresh known", async ({ page }) => {
    await seed(page, "known", 3, 0);
    await page.locator(".refresh-main-tab").click();
    await startSession(page);
    await answer(page, 1);
    await page.getByRole("button", { name: "Close session" }).first().click();
    await expect(card(page)).toContainText("1 / 3");
    await resetButton(page).click();
    await expect(card(page).getByRole("button", { name: "Start session" })).toBeVisible();
    await startSession(page);
    await expect(counter(page)).toHaveText("0 / 3");
  });

  test("Sort new words, in Ukrainian", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("wortly-locale", "uk");
      localStorage.setItem("wortly-locale-user-selected", "uk");
    });
    await page.goto("/");
    await card(page).locator(".primary-action").click();
    await page.locator(".session-footer button").last().click();
    await expect(counter(page)).toHaveText(/^1 \//);
    await page.locator(".session-close").first().click();
    await card(page).getByRole("button", { name: "Скинути заняття" }).click();
    await expect(card(page).locator(".session-start-progress")).toHaveCount(0);
    await expect(card(page)).toContainText("698");
  });
});
