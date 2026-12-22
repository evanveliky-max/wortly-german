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
});
