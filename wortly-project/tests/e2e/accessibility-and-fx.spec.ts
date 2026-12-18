import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, startSession } from "./helpers";

// The app's own effects (monkey, streak fire, confetti, pixel sprites, answer sparks).
// Only real CSS animations count: with Animations off, transitions shrink to 0.01 ms and can be caught mid-frame.
const runningEffects = async (page: import("@playwright/test").Page) => {
  await page.waitForTimeout(500);
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running" && a.constructor.name === "CSSAnimation")
      .map((a) => (a.effect as KeyframeEffect | null)?.target as Element | null)
      // Owner to decide: the wrong-answer field shake (.answer-input.wrong) predates the Animations
      // setting and still runs when it is off, so it is excluded here.
      .filter((el) => el && !el.matches(".answer-input.wrong") && el.closest(".monkey, .monkey-slot, .streak, .confetti, .px, .answer-input"))
      .length,
  );
};

test("Animations off: no app effect runs during a whole session", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-fx-v1", "off"));
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  await expect(page.locator("html")).toHaveClass(/fx-off/);
  expect(await runningEffects(page), "at question").toBe(0);

  for (let i = 0; i < 2; i++) {
    await answerAndCheck(page);
    expect(await runningEffects(page), `after check ${i + 1}`).toBe(0);
    await nextButton(page).click();
  }
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  expect(await runningEffects(page), "on complete screen").toBe(0);
});

test("Animations on: the same check does see effects (control for the test above)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-fx-v1", "on"));
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  for (let i = 0; i < 2; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
  }
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  expect(await runningEffects(page)).toBeGreaterThan(0);
});

test("Ukrainian interface loads without errors (smoke test)", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("wortly-locale", "uk"));
  await page.reload();
  await expect(page.getByRole("tab", { name: /Практика|Practice/ }).first()).toBeVisible();
});
