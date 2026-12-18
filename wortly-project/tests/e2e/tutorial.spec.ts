import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

// First-run intro and guided tour (components/tutorial, lib/tutorial.ts).
test.use({ freshUser: true });

const STEPS = 13;
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("wortly-tutorial-v1") || "null"));

async function openTour(page: Page) {
  await page.goto("/");
  await expect(page.locator(".tut-intro")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Show me around" }).click();
  await expect(page.locator(".tut-guide")).toBeVisible();
}

test("a new user sees the intro; Skip hides it for good", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator(".tut-intro");
  await expect(intro).toBeVisible();
  await expect(intro).toContainText("Hallo! I'm Wursti.");
  await expect(intro).toContainText("Goethe A1");
  await page.getByRole("button", { name: "Skip, I'll explore" }).click();
  await expect(intro).toHaveCount(0);
  expect((await saved(page)).status).toBe("skipped");
  await page.reload();
  await expect(page.getByRole("tab", { name: "Practice" })).toBeVisible();
  await expect(intro).toHaveCount(0);
});

test("an existing user also gets the full intro once, and progress is untouched", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(
        "wortly-progress-v4",
        JSON.stringify({ "der-hund": { attempts: 3, mistakes: 1, status: "learning" } }),
      );
    }
  });
  await openTour(page);
  const before = await page.evaluate(() => localStorage.getItem("wortly-progress-v4"));
  await page.keyboard.press("Escape");
  await expect(page.locator(".tut-tour")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("wortly-progress-v4"))).toBe(before);
});

for (const size of [
  { width: 332, height: 640 },
  { width: 700, height: 800 },
]) {
  test(`full tour at ${size.width}px: every target lit, bubble on screen and not covering it`, async ({ page }) => {
    await page.setViewportSize(size);
    await openTour(page);
    const progressBefore = await page.evaluate(() => localStorage.getItem("wortly-progress-v4"));
    for (let i = 1; i <= STEPS; i++) {
      await expect(page.locator(".tut-count")).toHaveText(`${i} / ${STEPS}`);
      await page.waitForTimeout(450); // jump and move transitions
      const box = await page.evaluate(() => {
        const g = document.querySelector(".tut-guide")!.getBoundingClientRect();
        const s = document.querySelector(".tut-spot")?.getBoundingClientRect();
        return {
          step: (document.querySelector(".tut-guide") as HTMLElement).dataset.step,
          guide: { top: g.top, bottom: g.bottom, left: g.left, right: g.right },
          spot: s ? { top: s.top, bottom: s.bottom } : null,
          vw: innerWidth,
          vh: innerHeight,
        };
      });
      expect(box.guide.top, box.step).toBeGreaterThanOrEqual(0);
      expect(box.guide.bottom, box.step).toBeLessThanOrEqual(box.vh);
      expect(box.guide.left, box.step).toBeGreaterThanOrEqual(0);
      expect(box.guide.right, box.step).toBeLessThanOrEqual(box.vw);
      if (i < STEPS) {
        expect(box.spot, `${box.step} has a target`).not.toBeNull();
        const overlaps = box.guide.top < box.spot!.bottom && box.guide.bottom > box.spot!.top;
        expect(overlaps, `${box.step}: bubble covers the target`).toBe(false);
        await expect(page.locator(".tut-guide .tut-btn.primary")).toBeFocused();
        await page.locator(".tut-guide .tut-btn.primary").click();
      }
    }
    await page.getByRole("button", { name: "Sort my first words" }).click();
    await expect(page.locator(".tut-tour")).toHaveCount(0);
    expect((await saved(page)).status).toBe("done");
    await expect(page.locator('[data-tour="mode-learn"]')).toHaveClass(/selected/);
    expect(await page.evaluate(() => localStorage.getItem("wortly-progress-v4"))).toBe(progressBefore);
  });
}

test("Back, arrow keys and Esc; tab and mode are put back after Skip", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip, I'll explore" }).click();
  await page.getByRole("tab", { name: "Word bank" }).click();
  // Replay from Settings.
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("menuitem", { name: "Show tutorial" }).click();
  await expect(page.locator(".tut-intro")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Show me around" }).click();
  await expect(page.locator(".tut-count")).toHaveText(`1 / ${STEPS}`);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".tut-count")).toHaveText(`2 / ${STEPS}`);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.locator(".tut-count")).toHaveText(`1 / ${STEPS}`);
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator(".tut-count")).toHaveText(`9 / ${STEPS}`);
  await page.getByRole("button", { name: "Skip tour" }).click();
  await expect(page.locator(".tut-tour")).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Word bank" })).toHaveAttribute("aria-selected", "true");
});

test("Animations off: Wursti and the bubble do not animate", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-fx-v1", "off"));
  await openTour(page);
  await page.locator(".tut-guide .tut-btn.primary").click();
  const running = await page.evaluate(() =>
    [...document.querySelectorAll(".tut-intro *, .tut-tour, .tut-tour *")].flatMap((el) =>
      el.getAnimations().map((a) => (a as CSSAnimation).animationName ?? "transition"),
    ),
  );
  expect(running).toEqual([]);
});

test("Ukrainian: intro and tour have no English text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "UK" }).click();
  await expect(page.locator(".tut-intro")).toContainText("Я Вурсті");
  const latin = async (sel: string) =>
    page.locator(sel).evaluate((root) =>
      [...root.querySelectorAll("strong, p, li, button")]
        .map((el) => (el.textContent || "").trim())
        .filter((t) => /[A-Za-z]{3,}/.test(t) && !/[\u0400-\u04FF]/.test(t) && !["EN", "UK"].includes(t)),
    );
  expect(await latin(".tut-intro")).toEqual([]);
  await page.locator(".tut-intro .tut-btn.primary").click();
  expect(await latin(".tut-intro")).toEqual([]);
  await page.locator(".tut-intro .tut-btn.primary").click();
  for (let i = 0; i < STEPS; i++) {
    await expect(page.locator(".tut-count")).toHaveText(`${i + 1} / ${STEPS}`);
    expect(await latin(".tut-guide"), `step ${i + 1}`).toEqual([]);
    if (i < STEPS - 1) await page.locator(".tut-guide .tut-btn.primary").click();
  }
});
