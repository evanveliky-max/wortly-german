import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { counter, startSession } from "./helpers";

async function openSort(page: Page) {
  await page.goto("/");
  await page.getByRole("tab", { name: "Practice" }).click();
  await page.getByText("Sort new words", { exact: true }).first().click();
  await startSession(page);
}

// A real touch drag through Chrome DevTools (exercises touch-action and pointer events).
async function touchDrag(page: Page, dx: number) {
  const box = (await page.locator(".sort-deck > .practice-card.swipeable").boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * i) / 8, y }] });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

const statusOf = (page: Page, count: number) =>
  page.evaluate((n) => {
    const progress = JSON.parse(localStorage.getItem("wortly-progress-v4") || "{}") as Record<string, { status?: string }>;
    return Object.values(progress).filter((p) => p.status === "learning").length === n;
  }, count);

test.describe("Sort new words: swipe", () => {
  test("swipe right adds the word to learning", async ({ page }) => {
    await openSort(page);
    await touchDrag(page, 220);
    await expect(counter(page)).toHaveText(/^1 \//);
    await expect.poll(() => statusOf(page, 1)).toBe(true);
  });

  test("swipe left skips the word and does not add it", async ({ page }) => {
    await openSort(page);
    await touchDrag(page, -220);
    await expect(counter(page)).toHaveText(/^1 \//);
    await expect.poll(() => statusOf(page, 0)).toBe(true);
  });

  test("a short drag snaps back and keeps the card", async ({ page }) => {
    await openSort(page);
    const meaning = await page.locator(".sort-deck > .practice-card.swipeable h2").innerText();
    await touchDrag(page, 40);
    await page.waitForTimeout(400);
    await expect(page.locator(".sort-deck > .practice-card.swipeable h2")).toHaveText(meaning);
    await expect(page.locator(".sort-deck > .practice-card.swipeable")).not.toHaveClass(/swiping/);
    await expect(counter(page)).toHaveText(/^0 \//);
  });

  test("mouse drag works too, and the buttons still work", async ({ page }) => {
    await openSort(page);
    const box = (await page.locator(".sort-deck > .practice-card.swipeable").boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y, { steps: 4 });
    await page.mouse.move(x + 200, y, { steps: 6 });
    await page.mouse.up();
    await expect(counter(page)).toHaveText(/^1 \//);
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(counter(page)).toHaveText(/^2 \//);
  });

  test("a new session starts in a new random order; Continue keeps the order", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Practice" }).click();
    await page.getByText("Sort new words", { exact: true }).first().click();
    const firsts = new Set<string>();
    for (let i = 0; i < 5; i++) {
      await startSession(page);
      firsts.add(await page.locator(".sort-deck > .practice-card.swipeable h2").innerText());
      await page.getByRole("button", { name: "Close session" }).click();
    }
    expect(firsts.size).toBeGreaterThan(1);

    // After one answer the session is in progress: closing and continuing must not reshuffle.
    await startSession(page);
    await touchDrag(page, 220);
    await expect(counter(page)).toHaveText(/^1 \//);
    const second = await page.locator(".sort-deck > .practice-card.swipeable h2").innerText();
    await page.getByRole("button", { name: "Close session" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator(".sort-deck > .practice-card.swipeable h2")).toHaveText(second);
  });

  test("the next word waits underneath and becomes the top card after a swipe or a button", async ({ page }) => {
    await openSort(page);
    const top = page.locator(".sort-deck > .practice-card.swipeable h2");
    const next = page.locator(".sort-deck > .deck-next h2");
    let waiting = await next.innerText();
    await touchDrag(page, -220);
    await expect(top).toHaveText(waiting);
    waiting = await next.innerText();
    await page.getByRole("button", { name: "Add to learning" }).click();
    await expect(top).toHaveText(waiting);
    await expect(counter(page)).toHaveText(/^2 \//);
  });

  test("fast sorting: 10 quick taps sort 10 words, a double tap sorts one", async ({ page }) => {
    await openSort(page);
    // Clicks from inside the page, so that their distance in time is exact.
    const tap = (times: number, gap: number) => page.evaluate(async ([n, ms]) => {
      for (let i = 0; i < n; i++) {
        document.querySelector<HTMLElement>(".session-footer .sort-actions button:last-child")!.click();
        await new Promise((done) => setTimeout(done, ms));
      }
    }, [times, gap]);
    await tap(2, 40);
    await expect(counter(page)).toHaveText(/^1 \//);
    await page.waitForTimeout(200);
    await tap(10, 150);
    await expect(counter(page)).toHaveText(/^11 \//);
    await expect.poll(() => statusOf(page, 11)).toBe(true);
    // The copies that flew away are gone, and the live card is the first one in the page.
    await expect(page.locator(".deck-fly")).toHaveCount(0);
    expect(await page.evaluate(() => document.querySelector(".session-window .practice-card")!.matches(".sort-deck > .swipeable"))).toBe(true);
  });

  test("the last card of a round: a second tap does not press a button on the break screen", async ({ page }) => {
    await openSort(page);
    for (let i = 0; i < 14; i++) {
      await page.locator(".sort-actions button").first().click();
      await expect(counter(page)).toHaveText(new RegExp(`^${i + 1} /`));
      await page.waitForTimeout(130);
    }
    await page.locator(".sort-actions button").first().click();
    await expect(page.locator(".round-break")).toBeVisible();
    // Whatever is at the place of the buttons while the last card flies: not a button of the break.
    const hit = await page.evaluate(() => {
      const done = document.querySelector(".round-break .session-complete-actions button")!.getBoundingClientRect();
      const layer = document.querySelector(".deck-fly");
      return layer ? !!document.elementFromPoint(done.left + 20, done.top + 10)?.closest(".deck-fly") : "already gone";
    });
    expect([true, "already gone"]).toContain(hit);
    await expect(page.locator(".deck-fly")).toHaveCount(0);
    await page.getByRole("button", { name: "Next round" }).click();
    await expect(counter(page)).toHaveText(/^0 \//);
  });
});
