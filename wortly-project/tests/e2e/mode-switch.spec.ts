import { test, expect } from "./fixtures";
import { chooseMode, markWords, startSession } from "./helpers";
import type { Page } from "@playwright/test";

// The Practice list (Learning, Needs practice, Known) used to sit above the mode buttons, only in Smart mix and the
// drills, so choosing a mode moved everything below it (owner, 2026-12-27). It now sits in the start card.
const list = (page: Page) => page.locator(".focus-status-select");
const tops = (page: Page) =>
  page.evaluate(() =>
    [".practice-mode-list", ".trainer", ".trainer h2", ".trainer .category-picker-trigger"].map((s) =>
      Math.round(document.querySelector(s)!.getBoundingClientRect().top + window.scrollY)));

for (const width of [332, 393, 1000]) {
  test(`choosing a mode moves neither the mode buttons nor the top of the card (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await markWords(page, "Learning", 3);
    await page.locator("[data-tour=mode-learn]").click();
    await expect(page.locator(".session-start h2")).toHaveText("Sort new words");
    await expect(list(page)).toHaveCount(0);
    const before = await tops(page);
    await page.locator("[data-tour=mode-smart]").click();
    await expect(page.locator(".session-start").locator(".focus-status-select")).toBeVisible();
    expect(await tops(page)).toEqual(before);
    await chooseMode(page, "Meaning");
    await expect(page.locator(".session-start h2")).toHaveText("Meaning");
    expect(await tops(page)).toEqual(before);
    await page.locator("[data-tour=mode-learn]").click();
    await expect(list(page)).toHaveCount(0);
    expect(await tops(page)).toEqual(before);
  });
}

test("the Practice list works from the card, on an empty list too, and is not in a session", async ({ page }) => {
  await markWords(page, "Learning", 3);
  await page.locator("[data-tour=mode-smart]").click();
  await expect(page.locator(".session-start")).toContainText("3 words");
  await list(page).click();
  await page.getByRole("option", { name: "Known" }).click();
  await expect(page.locator(".empty-state")).toContainText("Nothing to practice here");
  await page.locator(".empty-state .focus-status-select").click();
  await page.getByRole("option", { name: "Learning" }).click();
  await expect(page.locator(".session-start")).toContainText("3 words");
  await startSession(page);
  await expect(list(page)).toHaveCount(0);
});

test("Refresh known is first in the drills menu; the mode buttons stay and there is no Practice list", async ({ page }) => {
  await markWords(page, "Known", 2);
  await expect(page.locator(".main-tab")).toHaveText(["Practice", "Word bank"]);
  await page.locator("[data-tour=mode-learn]").click();
  const before = await tops(page);
  await page.locator("[data-tour=drills]").click();
  await expect(page.getByRole("menuitem").first()).toHaveText("Refresh known");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await chooseMode(page, "Refresh known");
  await expect(page.locator(".session-start h2")).toHaveText("Refresh known");
  await expect(page.locator(".session-start")).toContainText("2 words");
  await expect(list(page)).toHaveCount(0);
  await expect(page.locator("[data-tour=drills]")).toHaveClass(/selected/);
  await expect(page.locator("[data-tour=drills]")).toContainText("Refresh known");
  expect(await tops(page)).toEqual(before);
  // The Word bank and back, or a reload, returns to it.
  await page.getByRole("tab", { name: "Word bank" }).click();
  await page.getByRole("tab", { name: "Practice" }).click();
  await expect(page.locator(".session-start h2")).toHaveText("Refresh known");
  await page.reload();
  await expect(page.locator(".session-start h2")).toHaveText("Refresh known");
});
