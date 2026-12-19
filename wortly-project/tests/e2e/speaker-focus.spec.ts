import { test, expect } from "./fixtures";
import { chooseMode, markWords, startSession } from "./helpers";

test("tapping the speaker on the question keeps the answer field focused", async ({ page }) => {
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  const field = page.locator(".session-window .practice-card input").first();
  await expect(field).toBeFocused();
  await page.locator(".session-window .practice-card .speak-in-word").first().click();
  await expect(field).toBeFocused();
});
