import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, startSession } from "./helpers";

for (const mode of ["Meaning", "Recall"]) {
  test(`${mode}: after Check the keyboard is closed and the buttons sit at the bottom`, async ({ page }) => {
    await markWords(page, "Learning", 2);
    await chooseMode(page, mode);
    await startSession(page);
    await expect(page.locator(".session-window .practice-card input").first()).toBeFocused();
    await answerAndCheck(page);
    await expect(page.locator(".session-window [data-result]")).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("INPUT");
    // The buttons live in the pinned footer, below the result card.
    const actions = page.locator(".session-window .session-footer .result-actions");
    await expect(actions).toBeVisible();
    const box = await actions.boundingBox();
    const win = page.viewportSize()!;
    expect(box!.y + box!.height).toBeGreaterThan(win.height - 80);
    // Next brings the next question with the field focused again.
    await nextButton(page).click();
    await expect(page.locator(".session-window .practice-card input").first()).toBeFocused();
  });
}
