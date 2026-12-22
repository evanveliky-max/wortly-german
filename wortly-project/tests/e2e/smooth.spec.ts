import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { answerAndCheck, chooseMode, markWords, nextButton, openSettings, startSession } from "./helpers";

// SMOOTH_PLAN.md, section 2. The browser reports every CSS animation and transition that starts; anything that moves
// something other than transform or opacity (or a colour) makes the phone lay out or redraw the page on every frame.
// KNOWN_* hold what broke the rules when the tests were written. They may only shrink.
const KNOWN_COSTLY: string[] = [
  "transition box-shadow", // step D4
  "transition left", // the mascot on the progress bar, step D1
];
const KNOWN_ENDLESS: string[] = [
  "pxf4", // streak flame, step D11
  "confetti-fall", // step D12
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-fx-v1", "on");
    const cheap = /^(transform|opacity|scale|rotate|translate|.*color|fill|stroke)$/;
    const seen = ((window as unknown as { __costly: Set<string> }).__costly = new Set<string>());
    document.addEventListener("transitionrun", (e) => {
      if (!cheap.test(e.propertyName)) seen.add(`transition ${e.propertyName}`);
    }, true);
    document.addEventListener("animationstart", (e) => {
      const animation = (e.target as Element)
        .getAnimations({ subtree: true })
        .find((a) => (a as CSSAnimation).animationName === e.animationName);
      for (const frame of (animation?.effect as KeyframeEffect | undefined)?.getKeyframes() ?? [])
        for (const name of Object.keys(frame))
          if (!["offset", "computedOffset", "easing", "composite"].includes(name) && !cheap.test(name)) seen.add(`${e.animationName} ${name}`);
    }, true);
  });
});

const costly = (page: Page) =>
  page.evaluate(() => [...(window as unknown as { __costly: Set<string> }).__costly].sort());

/** Endless animations still running once the screen has been left alone for a while. */
async function endless(page: Page): Promise<string[]> {
  await page.waitForTimeout(4000);
  return page.evaluate(() => [
    ...new Set(
      document
        .getAnimations()
        .filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity)
        .map((a) => (a as CSSAnimation).animationName ?? "script"),
    ),
  ].sort());
}
const unknown = (found: string[], known: string[]) => found.filter((name) => !known.includes(name));

test("outside a session: cheap animations only, nothing keeps moving", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word bank" }).click();
  await page.locator(".word-card-details summary").first().click();
  await page.locator(".card-status-button").first().click();
  await page.getByRole("menuitem", { name: "Learning" }).click();
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "Word bank").toEqual([]);
  await page.getByRole("tab", { name: "Practice" }).click();
  await chooseMode(page, "Meaning");
  await openSettings(page);
  await page.locator(".settings-page").getByRole("button", { name: "Back", exact: true }).click();
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "Practice").toEqual([]);
  expect(unknown(await costly(page), KNOWN_COSTLY)).toEqual([]);
});

test("drill session: cheap animations only, nothing keeps moving", async ({ page }) => {
  await markWords(page, "Learning", 2);
  await chooseMode(page, "Meaning");
  await startSession(page);
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "question").toEqual([]);
  await answerAndCheck(page);
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "result").toEqual([]);
  await nextButton(page).click();
  await answerAndCheck(page);
  await nextButton(page).click();
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "complete screen").toEqual([]);
  expect(unknown(await costly(page), KNOWN_COSTLY)).toEqual([]);
});

test("Sort new words: cheap animations only, nothing keeps moving", async ({ page }) => {
  await page.goto("/");
  await startSession(page);
  await page.waitForTimeout(2200); // the swipe hint
  const add = page.locator(".sort-actions button").last();
  await add.click();
  await page.waitForTimeout(500);
  await add.click();
  expect.soft(unknown(await endless(page), KNOWN_ENDLESS), "card").toEqual([]);
  expect(unknown(await costly(page), KNOWN_COSTLY)).toEqual([]);
});

test("new motion is short, and Animations off stops it", async ({ page }) => {
  // How far Smart mix shrinks while pressed, and how long the drill menu fades in (it opens on touch-down).
  const motion = async () => {
    const button = page.locator(".practice-mode-list>button").nth(1);
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + 8, box.y + 8);
    await page.mouse.down();
    await page.waitForTimeout(250);
    const press = await button.evaluate((el) => getComputedStyle(el).scale);
    await page.mouse.up();
    const menu = page.locator("[data-slot=dropdown-menu-content]");
    await page.locator(".practice-mode-list>button").nth(2).click();
    const time = await menu.evaluate((el) => getComputedStyle(el).animationDuration);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    return { press, time };
  };
  await page.goto("/");
  await page.locator(".session-start").waitFor();
  expect(await motion()).toEqual({ press: "0.97", time: "0.12s" });
  await page.evaluate(() => document.documentElement.classList.add("fx-off"));
  expect(await motion()).toEqual({ press: "1", time: "0s" });
});
