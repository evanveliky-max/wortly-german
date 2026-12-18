import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, counter, markWords, nextButton, sessionWindow, startSession } from "./helpers";

test.describe("session flow", () => {
  test("complete screen stays in the session, has no Smart mix, and closes the keyboard", async ({ page }) => {
    await markWords(page, "Learning", 2);
    await chooseMode(page, "Meaning");
    await startSession(page);

    for (let i = 0; i < 2; i++) {
      await answerAndCheck(page);
      await nextButton(page).click();
    }
    const complete = page.locator(".session-window .session-complete");
    await expect(complete).toBeVisible();
    await expect(complete.getByRole("button", { name: "Smart mix" })).toHaveCount(0);
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("INPUT");

    await page.getByRole("button", { name: "Done" }).click();
    await expect(sessionWindow(page)).toHaveCount(0);
    await expect(page.locator(".session-start")).toContainText("Session complete");
    await expect(page.locator(".session-complete")).toHaveCount(0);
  });

  test("Skip word moves to a different word", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    const word = page.locator(".session-window h2").first();
    const before = await word.innerText();
    await page.locator(".session-window .skip-link").click();
    await expect(word).not.toHaveText(before);
  });

  test("a session in progress resumes after reload", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await answerAndCheck(page);
    await nextButton(page).click();
    // The counter updates after the card has faded out, so wait for it rather than reading it once.
    await expect(counter(page)).toHaveText("1 / 3");
    // Progress is saved asynchronously; give it time before reloading.
    await page.waitForTimeout(500);

    await page.reload();
    // Saved data is loaded after the first render; wait for it before choosing Continue.
    await page.waitForTimeout(800);
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(sessionWindow(page)).toBeVisible();
    await expect(counter(page)).toHaveText("1 / 3");
  });
});

test.describe("small UI fixes", () => {
  test("English interface: Meaning field placeholder is English", async ({ page }) => {
    await markWords(page, "Learning", 2);
    await chooseMode(page, "Meaning");
    await startSession(page);
    await expect(page.locator(".session-window .practice-card input").first()).toHaveAttribute("placeholder", "Type the meaning");
  });

  test("complete screen leaves no empty footer bar", async ({ page }) => {
    await markWords(page, "Learning", 2);
    await chooseMode(page, "Meaning");
    await startSession(page);
    for (let i = 0; i < 2; i++) {
      await answerAndCheck(page);
      await nextButton(page).click();
    }
    await expect(page.locator(".session-window .session-complete")).toBeVisible();
    const footer = page.locator(".session-footer");
    if ((await footer.count()) > 0) {
      const box = await footer.boundingBox();
      expect(box?.height ?? 0, "empty footer height").toBe(0);
    }
  });
});
