import { test, expect } from "./fixtures";
import { chooseMode, counter, markWords, primaryCheck, startSession, waitForScrollEnd } from "./helpers";

test.describe("article picker", () => {
  test("Noun forms: Check and Enter without an article shake the picker", async ({ page }) => {
    await markWords(page, "Learning", 20);
    await chooseMode(page, "Noun forms");
    await startSession(page);
    const picker = page.locator(".session-window .article-picker");
    const plural = page.locator(".session-window .practice-card input:enabled").last();
    await plural.fill("abc");
    await plural.press("Enter");
    await expect(picker).toHaveClass(/shake/);
    await expect(page.locator("[data-result]")).toHaveCount(0);
    await expect(picker).not.toHaveClass(/shake/);
    await primaryCheck(page).click();
    await expect(picker).toHaveClass(/shake/);
    await expect(page.locator("[data-result]")).toHaveCount(0);
    await picker.locator("button").first().click();
    await primaryCheck(page).click();
    await expect(page.locator("[data-result]")).toHaveCount(1);
  });

  test("Check needs an article; after checking, the picked article is shown with a tick or a cross", async ({ page }) => {
    await markWords(page, "Learning", 20);
    await chooseMode(page, "Recall");
    await startSession(page);

    // Skip until a noun question shows the picker: 4 of the 20 words are nouns, a round has 15 words.
    // Wait for the next word, not for a fixed time: on a busy machine a noun could be skipped unseen.
    const picker = page.locator(".session-window .article-picker");
    for (let i = 0; i < 14 && (await picker.count()) === 0; i++) {
      await page.locator(".session-window .skip-link").click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i + 1} /`));
      await expect(page.locator(".session-window .practice-card.card-out")).toHaveCount(0);
    }
    expect(await picker.count(), "no noun question in the first round").toBeGreaterThan(0);

    await page.locator(".session-window .practice-card input:enabled").first().fill("abc");
    // Check without an article: the picker shakes and no result appears.
    await primaryCheck(page).click();
    await expect(picker).toHaveClass(/shake/);
    await expect(page.locator("[data-result]")).toHaveCount(0);
    await expect(picker).not.toHaveClass(/shake/);

    const buttons = picker.locator("button");
    const pickedArticle = ((await buttons.first().textContent()) ?? "").trim();
    await buttons.first().click();
    await expect(buttons.first()).toHaveClass(/picked/);
    await expect(primaryCheck(page)).toBeEnabled();
    await primaryCheck(page).click();
    await waitForScrollEnd(page);

    // The result card shows the word with its article and the picked article as the first tag:
    // green with a tick when it is right, red with a cross when it is wrong.
    const title = ((await page.locator(".session-window .result-card > h2").textContent()) ?? "").trim();
    const chip = page.locator(".session-window .result-chips .result-chip").first();
    await expect(chip).toHaveText(pickedArticle);
    await expect(chip).toHaveClass(title.startsWith(`${pickedArticle} `) ? /\bok\b/ : /\bbad\b/);
  });
});
