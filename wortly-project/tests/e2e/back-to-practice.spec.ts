import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, nextButton, startSession } from "./helpers";
import { GOETHE_WORDS } from "../../app/words";
import type { Page } from "@playwright/test";

const nouns = GOETHE_WORDS.filter((w) => w.kind === "noun" && w.plural && w.plural !== "—" && !w.german.includes("(")).slice(0, 17);
const saved = (page: Page, id: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem("wortly-progress-v4") || "{}")[k], id);

/** Saves Known words with these numbers of mistakes since they became Known. */
async function seed(page: Page, mistakes: number[]) {
  const progress = Object.fromEntries(
    mistakes.map((knownMistakes, i) => [nouns[i].id, { seen: 9, earned: 0, possible: 9, mistakes: 9, statsVersion: 2, status: "known", known: true, knownMistakes }]),
  );
  await page.goto("/");
  await page.evaluate((p) => localStorage.setItem("wortly-progress-v4", JSON.stringify(p)), progress);
  await page.reload();
}
async function answerWrong(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
}
const openRefresh = async (page: Page) => {
  await chooseMode(page, "Refresh known");
  await startSession(page);
};

test("Refresh known: the end screen offers words with 5 mistakes, one or all; the rest stays Known", async ({ page }) => {
  await seed(page, [4, 4, 4, 0]);
  await openRefresh(page);
  await answerWrong(page, 4);
  const offer = page.locator(".session-complete .back-to-practice");
  await expect(offer.locator("li")).toHaveCount(3);
  await expect(offer).toContainText("at least 5");
  await offer.locator("li button").first().click();
  await expect(offer.locator("li")).toHaveCount(2);
  await offer.getByRole("button", { name: "Move all to practice (2)" }).click();
  await expect(offer).toHaveCount(0);
  await expect(page.locator(".session-complete h2")).toHaveText("Refresh complete");
  await page.waitForTimeout(600);
  for (const w of nouns.slice(0, 3)) expect(await saved(page, w.id)).toMatchObject({ status: "needs", known: false, knownMistakes: 0, mistakes: 10 });
  expect(await saved(page, nouns[3].id)).toMatchObject({ status: "known", knownMistakes: 1 });
});

test("a drill on the Known list offers them too; a word left alone is offered again", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-practice-after-v1", "2"));
  await seed(page, [1, 0]);
  await page.evaluate(() => localStorage.setItem("wortly-view-v1", JSON.stringify({ tab: "practice", topic: "All words", mode: "meaning", focus: "known" })));
  await page.reload();
  await startSession(page);
  await answerWrong(page, 2);
  await expect(page.locator(".back-to-practice li")).toHaveCount(1);
  await expect(page.locator(".ready-known")).toHaveCount(0);
  await page.getByRole("button", { name: "Practice this list again" }).click();
  await answerWrong(page, 2);
  await expect(page.locator(".back-to-practice li")).toHaveCount(2);
});

test("Refresh known, round break: only this round's words, and the next round goes on", async ({ page }) => {
  test.setTimeout(120_000);
  await seed(page, Array(17).fill(4));
  await openRefresh(page);
  await answerWrong(page, 15);
  const pause = page.locator(".round-break");
  await expect(pause.locator(".back-to-practice li")).toHaveCount(5);
  await pause.getByRole("button", { name: "Move all to practice (15)" }).click();
  await expect(pause.locator(".back-to-practice")).toHaveCount(0);
  await pause.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator(".session-progress-actions strong").first()).toHaveText("0 / 2");
  await answerWrong(page, 2);
  await expect(page.locator(".session-complete .back-to-practice li")).toHaveCount(2);
});

test("Ukrainian: the offer has no English text", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-locale", "uk");
    localStorage.setItem("wortly-locale-user-selected", "uk");
  });
  await seed(page, [4, 4]);
  await page.locator("[data-tour=drills]").click();
  await page.getByRole("menuitem", { name: "Повторити вивчене" }).click();
  await page.locator(".session-start .primary-action").click();
  await answerWrong(page, 2);
  const texts = await page.locator(".back-to-practice").evaluate((root) =>
    [...root.querySelectorAll("h3, p, small, button")].map((el) => (el.textContent || "").trim()));
  expect(texts.length).toBeGreaterThan(4);
  for (const t of texts) expect(t).toMatch(/[\u0400-\u04FF]/);
  const labels = await page.locator(".back-to-practice [aria-label]").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")!));
  for (const t of labels) expect(t).toMatch(/[\u0400-\u04FF]/);
});
