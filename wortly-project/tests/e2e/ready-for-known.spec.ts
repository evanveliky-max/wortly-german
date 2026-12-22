import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, nextButton, openSettings, startSession } from "./helpers";
import { GOETHE_WORDS } from "../../app/words";
import type { Page } from "@playwright/test";

// Nouns with a plural: meaning, recall and forms are all their exercises.
const nouns = GOETHE_WORDS.filter((w) => w.kind === "noun" && w.plural && w.plural !== "—" && !w.german.includes("(")).slice(0, 16);
const statusOf = (page: Page, id: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem("wortly-progress-v4") || "{}")[k], id);

/** Saves `count` learning words; the first `ready` lack one correct Meaning answer, the rest have none. */
async function seed(page: Page, count: number, ready: number, times = 5) {
  const progress = Object.fromEntries(
    nouns.slice(0, count).map((w, i) => [
      w.id,
      { seen: 0, earned: 0, possible: 0, statsVersion: 2, status: "learning", drillCorrect: i < ready ? { meaning: times - 1, recall: times, forms: times } : {} },
    ]),
  );
  await page.goto("/");
  await page.evaluate((p) => localStorage.setItem("wortly-progress-v4", JSON.stringify(p)), progress);
  await page.reload();
  await chooseMode(page, "Meaning");
  await startSession(page);
}

/** Answers every Meaning question on screen correctly, up to `count` words. */
async function answerRight(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const field = page.locator(".session-window .practice-card .answer-input input");
    await expect(field).toBeEnabled();
    const german = (await page.locator(".session-window .practice-card h1, .session-window .practice-card h2").first().innerText()).trim();
    // the longest match: "der Anruf" is also the start of "der Anrufbeantworter"
    const word = nouns.filter((w) => german.startsWith(`${w.article} ${w.german}`)).sort((x, y) => y.german.length - x.german.length)[0];
    await field.fill(word.meaning);
    await page.locator(".session-window .practice-card .primary-action").first().click();
    await expect(page.locator("[data-result].perfect")).toBeVisible();
    await nextButton(page).click();
    await expect(page.locator("[data-result]")).toHaveCount(0);
  }
}

test("session end lists the ready words, moves one, then the rest", async ({ page }) => {
  await seed(page, 4, 3);
  await answerRight(page, 4);
  const offer = page.locator(".session-complete .ready-known");
  await expect(offer.locator("li")).toHaveCount(3);
  await expect(offer).toContainText("at least 5×");
  await offer.locator("li button").first().click();
  await expect(offer.locator("li")).toHaveCount(2);
  await offer.getByRole("button", { name: "Move all to known (2)" }).click();
  await expect(offer).toHaveCount(0);
  await expect(page.locator(".session-complete .session-summary")).toBeVisible();
  await page.waitForTimeout(600);
  for (const w of nouns.slice(0, 3)) expect((await statusOf(page, w.id)).status).toBe("known");
  expect((await statusOf(page, nouns[3].id)).status).toBe("learning");
});

test("no offer after a wrong answer or below the number", async ({ page }) => {
  await seed(page, 2, 2);
  for (let i = 0; i < 2; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
  }
  await expect(page.locator(".session-complete")).toBeVisible();
  await expect(page.locator(".ready-known")).toHaveCount(0);
  expect((await statusOf(page, nouns[0].id)).drillCorrect.meaning).toBe(4);
});

test("the number in Settings is used", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-known-after-v1", "2"));
  await seed(page, 1, 1, 2);
  await answerRight(page, 1);
  await expect(page.locator(".ready-known")).toContainText("at least 2×");
  await expect(page.locator(".ready-known li")).toHaveCount(1);
  await expect(page.locator(".ready-known-all")).toHaveCount(0);
});

for (const height of [332, 700]) {
  test(`round break with a full list at ${height} px: top reachable, Show all, Next round works`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 393, height });
    await seed(page, 16, 16);
    await answerRight(page, 15);
    const pause = page.locator(".round-break");
    await expect(pause.locator(".ready-known li")).toHaveCount(5);
    await pause.getByRole("button", { name: "Show all (15)" }).click();
    await expect(pause.locator(".ready-known li")).toHaveCount(15);
    // a list taller than the window scrolls from its top, nothing is cut off above it
    const above = await pause.evaluate((el) => {
      el.scrollTop = 0;
      return el.querySelector("h2")!.getBoundingClientRect().top - el.getBoundingClientRect().top;
    });
    expect(above).toBeGreaterThanOrEqual(0);
    expect(await pause.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    await pause.getByRole("button", { name: "Move all to known (15)" }).click();
    await expect(pause.locator(".ready-known")).toHaveCount(0);
    await pause.getByRole("button", { name: "Next round" }).click();
    await expect(page.locator(".session-progress-actions strong").first()).toHaveText("0 / 1");
  });
}

test("Ukrainian: the offer has no English text", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-known-after-v1", "1");
  });
  await seed(page, 2, 2, 1);
  await answerRight(page, 2);
  await page.evaluate(() => {
    localStorage.setItem("wortly-locale", "uk");
    localStorage.setItem("wortly-locale-user-selected", "uk");
  });
  await expect(page.locator(".ready-known li")).toHaveCount(2);
  await page.locator(".session-complete-actions button").last().click();
  await page.reload();
  await page.locator(".session-start .primary-action").click();
  for (let i = 0; i < 2; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
  }
  const texts = await page.locator(".ready-known").evaluate((root) =>
    [...root.querySelectorAll("h3, p, small, button")].map((el) => (el.textContent || "").trim()));
  for (const t of texts) expect(t).toMatch(/[\u0400-\u04FF]/);
});

test.describe("category picker in the start card", () => {
  test("only inside the card, on every card outside a session", async ({ page }) => {
    await page.goto("/");
    const picker = page.getByRole("button", { name: /^Category:/ });
    await expect(picker).toHaveCount(1);
    await expect(page.locator(".session-start").getByRole("button", { name: /^Category:/ })).toBeVisible();
    // an empty list keeps it, so another topic can be chosen
    await chooseMode(page, "Meaning");
    await expect(page.locator(".empty-state").getByRole("button", { name: /^Category:/ })).toBeVisible();
    await page.locator("[data-tour=mode-learn]").click();
    await picker.click();
    await page.getByRole("option", { name: /Modal verbs/ }).click();
    await expect(page.locator(".session-start")).toContainText("7 words");
    await startSession(page);
    await expect(page.locator(".session-window .category-picker-trigger")).toHaveCount(0);
  });
});
