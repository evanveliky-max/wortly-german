import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, startSession, primaryCheck, waitForScrollEnd } from "./helpers";

// Visual snapshots (393x700 iPhone-sized, Animations off, the same first 3 words every time).
// Baselines live in tests/e2e/visual.spec.ts-snapshots/ and are approved by the owner.
// NEVER update them (--update-snapshots) without the owner's OK. They are made on Linux with system Chrome;
// another OS or font set will differ slightly.
const SHOT = { maxDiffPixels: 100, threshold: 0.1, animations: "disabled" as const, caret: "hide" as const };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-fx-v1", "off");
    // The app shuffles the question order with crypto.getRandomValues. Make it repeatable so every
    // run asks the same words in the same order (test only, the app is not changed).
    let n = 0;
    crypto.getRandomValues = ((arr: ArrayBufferView) => {
      const a = arr as unknown as Uint32Array;
      for (let i = 0; i < a.length; i++) a[i] = Math.imul(++n, 2654435761) >>> 0;
      return arr;
    }) as typeof crypto.getRandomValues;
    // Toasts never auto-dismiss under touch emulation and would cover the top of every shot.
    const hide = () => {
      const style = document.createElement("style");
      style.textContent = "[data-sonner-toaster]{display:none!important}";
      document.head.appendChild(style);
    };
    if (document.head) hide();
    else document.addEventListener("DOMContentLoaded", hide);
  });
});

async function openSession(page: import("@playwright/test").Page, mode: string) {
  await markWords(page, "Learning", 3);
  await chooseMode(page, mode);
  await startSession(page);
  await page.waitForTimeout(600); // let the opening slide settle
  // The blinking text cursor and focus ring would make shots unstable.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
}

test("session question (Meaning)", async ({ page }) => {
  await openSession(page, "Meaning");
  await expect(page).toHaveScreenshot("question-meaning.png", SHOT);
});

test("header only", async ({ page }) => {
  await openSession(page, "Meaning");
  await expect(page.locator(".session-header")).toHaveScreenshot("session-header.png", SHOT);
});

test("result after a wrong answer", async ({ page }) => {
  await openSession(page, "Meaning");
  await answerAndCheck(page);
  await page.waitForTimeout(400);
  await expect(page).toHaveScreenshot("result-wrong.png", SHOT);
});

test("article picker after Check (Noun forms)", async ({ page }) => {
  await openSession(page, "Noun forms");
  await page.locator(".session-window .practice-card input:enabled").last().fill("abc");
  await page.locator(".session-window .article-picker button").first().click();
  await primaryCheck(page).click();
  await waitForScrollEnd(page);
  await page.waitForTimeout(400);
  await expect(page).toHaveScreenshot("article-after-check.png", SHOT);
});

test("complete screen", async ({ page }) => {
  await openSession(page, "Meaning");
  for (let i = 0; i < 3; i++) {
    await answerAndCheck(page);
    await nextButton(page).click();
  }
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  await page.waitForTimeout(600);
  await expect(page).toHaveScreenshot("session-complete.png", SHOT);
});
