import { test, expect } from "./fixtures";
import { chooseMode, markWords, primaryCheck, startSession, waitForScrollEnd } from "./helpers";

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

  test("Check needs an article; after checking, the right one is marked and a wrong pick is crossed", async ({ page }) => {
    await markWords(page, "Learning", 20);
    await chooseMode(page, "Recall");
    await startSession(page);

    // Skip until a noun question shows the picker (at most 15 skips).
    const picker = page.locator(".session-window .article-picker");
    for (let i = 0; i < 15 && (await picker.count()) === 0; i++) {
      await page.locator(".session-window .skip-link").click();
      await page.waitForTimeout(300);
    }
    expect(await picker.count(), "no noun question within 15 skips").toBeGreaterThan(0);

    await page.locator(".session-window .practice-card input:enabled").first().fill("abc");
    // Check without an article: the picker shakes and no result appears.
    await primaryCheck(page).click();
    await expect(picker).toHaveClass(/shake/);
    await expect(page.locator("[data-result]")).toHaveCount(0);
    await expect(picker).not.toHaveClass(/shake/);

    const buttons = picker.locator("button");
    await buttons.first().click();
    await expect(buttons.first()).toHaveClass(/picked/);
    await expect(primaryCheck(page)).toBeEnabled();
    await primaryCheck(page).click();
    await waitForScrollEnd(page);

    await expect(picker.locator("button.right")).toHaveCount(1);
    const firstClass = (await buttons.first().getAttribute("class")) ?? "";
    // The picked (first) button is either the correct one or marked wrong.
    expect(/\bright\b|\bwrong\b/.test(firstClass), `picked button class: ${firstClass}`).toBe(true);
    await expect(picker.locator("button:disabled")).toHaveCount(3);
  });
});
