import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, startSession } from "./helpers";

// Everything that moves in the session window: char, streak fire, confetti, the opening slide, cards, result, shake.
// Only real CSS animations count: with Animations off, transitions shrink to 0.01 ms and can be caught mid-frame.
const runningEffects = async (page: import("@playwright/test").Page) => {
  await page.waitForTimeout(500);
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running" && a.constructor.name === "CSSAnimation")
      .map((a) => (a.effect as KeyframeEffect | null)?.target as Element | null)
      .filter((el) => el && el.closest(".session-window"))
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

test("Animations off: the session window does not slide in, and a wrong field is red but does not shake", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-fx-v1", "off");
    const seen = ((window as unknown as { __played: string[] }).__played = []) as string[];
    document.addEventListener("animationstart", (e) => {
      const time = parseFloat(getComputedStyle(e.target as Element).animationDuration);
      if (time > 0.01 && (e.target as Element).closest(".session-window")) seen.push(e.animationName);
    }, true);
  });
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  await page.waitForTimeout(300);
  await answerAndCheck(page);
  expect(await page.evaluate(() => (window as unknown as { __played: string[] }).__played)).toEqual([]);
  // The question shows no wrong field after Check any more, so put the class on one to see its look.
  await nextButton(page).click();
  const field = page.locator(".session-window .answer-input").first();
  await expect(field).toBeVisible();
  const look = await field.evaluate(async (el) => {
    el.classList.add("wrong");
    (document.activeElement as HTMLElement | null)?.blur(); // a focused field has its own blue border
    await new Promise((done) => setTimeout(done, 100));
    const s = getComputedStyle(el);
    return { shakes: parseFloat(s.animationDuration) > 0.001, border: s.borderTopColor };
  });
  expect(look).toEqual({ shakes: false, border: "rgb(213, 103, 103)" });
});

test("Ukrainian interface loads without errors (smoke test)", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("wortly-locale", "uk"));
  await page.reload();
  await expect(page.getByRole("tab", { name: /Практика|Practice/ }).first()).toBeVisible();
});
