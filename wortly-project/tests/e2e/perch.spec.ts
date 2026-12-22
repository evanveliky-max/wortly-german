import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { startSession } from "./helpers";

// Wursti perch (PERCH_PLAN.md): outside a session he jumps onto the tapped element and sits on its top edge.
// Seat line = canvas row 39 of the 48 px mascot box; body centre = canvas column 22.
const SEAT = 39;
const CENTER = 22;

const perch = (page: Page) => page.locator(".perch");

/** Wait until he has landed and is still (pose sit or sit-look, no movement running). */
async function settled(page: Page) {
  await page.waitForFunction(() => {
    const w = document.querySelector<HTMLElement>(".perch");
    const m = document.querySelector(".perch-mover");
    return (
      !!w &&
      !!m &&
      w.style.display !== "none" &&
      (w.dataset.pose === "sit" || w.dataset.pose === "sit-look") &&
      m.getAnimations().length === 0
    );
  });
}

/** After a tap: wait for the jump to start, then for the landing. */
async function landed(page: Page) {
  await page.waitForFunction(() => /crouch|jump/.test(document.querySelector<HTMLElement>(".perch")?.dataset.pose ?? ""));
  await settled(page);
}

/** His seat point (screen px), or null when hidden. */
async function seat(page: Page) {
  return page.evaluate(() => {
    const w = document.querySelector<HTMLElement>(".perch");
    if (!w || w.style.display === "none") return null;
    const r = w.getBoundingClientRect();
    return { x: r.left + 22, y: r.top + 39 };
  });
}

async function tapOn(page: Page, selector: string) {
  await page.locator(selector).first().tap();
}

async function expectSitsOn(page: Page, selector: string, afterTap = true, tolerance = 1) {
  if (afterTap) await landed(page);
  else await settled(page);
  const s = await seat(page);
  const box = await page.locator(selector).first().boundingBox();
  expect(s, "mascot visible").not.toBeNull();
  expect(Math.abs(s!.y - box!.y), "seat line on the top edge").toBeLessThanOrEqual(tolerance);
  expect(s!.x).toBeGreaterThanOrEqual(box!.x);
  expect(s!.x).toBeLessThanOrEqual(box!.x + box!.width);
}

test("sits on the start card at first, still", async ({ page }) => {
  await page.goto("/");
  await expectSitsOn(page, "[data-perch-home]", false);
  const anims = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".perch, .perch *")).flatMap((e) => e.getAnimations()).length,
  );
  expect(anims, "no movement without a tap").toBe(0);
});

test("jumps onto a tapped mode and does not cover any text", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  await tapOn(page, "[data-tour=mode-smart]");
  await expectSitsOn(page, "[data-tour=mode-smart]");
  // the body box above the seat must not overlap any text on the page
  const hits = await page.evaluate(
    ({ SEAT, CENTER }) => {
      const r = document.querySelector(".perch")!.getBoundingClientRect();
      const sx = r.left + CENTER;
      const sy = r.top + SEAT;
      const body = { left: sx - 10, right: sx + 10, top: sy - 26, bottom: sy - 2 };
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent?.trim() || n.parentElement?.closest(".perch-layer")) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const t of Array.from(range.getClientRects()))
          if (t.width && t.left < body.right && t.right > body.left && t.top < body.bottom && t.bottom > body.top)
            out.push(n.textContent.trim());
      }
      return out;
    },
    { SEAT, CENTER },
  );
  expect(hits).toEqual([]);
});

test("never blocks a tap", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  const s = await seat(page);
  const hit = await page.evaluate(({ x, y }) => {
    const e = document.elementFromPoint(x, y - 15);
    return !!e?.closest(".perch-layer");
  }, s!);
  expect(hit).toBe(false);
  await expect(perch(page)).toHaveCSS("pointer-events", "none");
  await expect(page.locator(".perch-layer")).toHaveAttribute("aria-hidden", "true");
});

test("a tap on the element he sits on gives a short kick, nothing loops", async ({ page }) => {
  await page.goto("/");
  await tapOn(page, "[data-tour=mode-smart]");
  await landed(page);
  await page.waitForTimeout(800);
  await tapOn(page, "[data-tour=mode-smart]");
  await page.waitForTimeout(100);
  const iterations = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".perch, .perch *"))
      .flatMap((e) => e.getAnimations())
      .map((a) => a.effect?.getComputedTiming().iterations ?? 0),
  );
  expect(iterations.length, "the kick plays").toBeGreaterThan(0);
  for (const n of iterations) expect(n).toBeLessThanOrEqual(2);
  await page.waitForTimeout(1000);
  const left = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".perch, .perch *")).flatMap((e) =>
      e.getAnimations().filter((a) => a.playState === "running"),
    ).length,
  );
  expect(left, "still again after the kick").toBe(0);
});

test("hidden in a session, back on his spot after closing it", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  const before = await seat(page);
  await startSession(page);
  await expect(perch(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Close session" }).first().click();
  await expect(page.locator(".session-window")).toHaveCount(0);
  await settled(page);
  const after = await seat(page);
  expect(Math.abs(after!.x - before!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
});

test("moves with his element when the page scrolls", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word bank" }).click();
  await tapOn(page, ".word-card .card-status-button");
  await page.keyboard.press("Escape");
  // 2 px, not 1: on the CI runner the seat after a scroll sometimes lands 1.28 px off (sub-pixel layout; owner's OK, 2026-12-21).
  await expectSitsOn(page, ".word-card .card-status-button", true, 2);
  await page.evaluate(() => window.scrollBy(0, 120));
  await page.waitForTimeout(200);
  await expectSitsOn(page, ".word-card .card-status-button", false, 2);
});

test("drops onto the home spot of the Word bank after a tab switch", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  await page.getByRole("tab", { name: "Word bank" }).click();
  await expectSitsOn(page, ".bank-toolbar");
});

test("Animations off in Settings: not drawn", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("switch", { name: "Animations" }).click();
  await expect(perch(page)).toHaveCount(0);
});

test("own Settings item: off hides him, on brings him back, saved over a reload", async ({ page }) => {
  await page.goto("/");
  await settled(page);
  const toggle = async () => {
    if (!(await page.locator(".settings-page").isVisible())) await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("switch", { name: "Wursti jumps around" }).click();
  };
  await toggle();
  await expect(perch(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("wortly-perch-v1"))).toBe("off");
  // Animations stay on: the other effects are not touched
  expect(await page.evaluate(() => document.documentElement.classList.contains("fx-off"))).toBe(false);
  await page.reload();
  await page.waitForTimeout(500);
  await expect(perch(page)).toHaveCount(0);
  await toggle();
  await expect(perch(page)).toHaveCount(1);
});

test("Wursti item is greyed out while Animations is off", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-fx-v1", "off"));
  await page.goto("/");
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("switch", { name: "Wursti jumps around" })).toBeDisabled();
});

test("saved Animations off: not drawn, even after taps", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wortly-fx-v1", "off"));
  await page.goto("/");
  await tapOn(page, "[data-tour=mode-smart]");
  await page.waitForTimeout(800);
  await expect(perch(page)).toHaveCount(0);
});

test("reduced motion: not drawn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(perch(page)).toHaveCount(0);
});

test.describe("tutorial", () => {
  test.use({ freshUser: true });
  test("not drawn during the intro", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".tut-intro")).toBeVisible();
    await expect(perch(page)).toHaveCount(0);
  });
});

test.describe("desktop", () => {
  test.use({ viewport: { width: 1100, height: 800 }, isMobile: false, hasTouch: false });

  test("follows keyboard focus (Tab)", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.locator("[data-tour=mode-learn]").focus();
    await page.keyboard.press("Tab");
    const id = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.tour ?? "");
    expect(id).toBe("mode-smart");
    await expectSitsOn(page, "[data-tour=mode-smart]");
  });

  test("jumps onto a tab", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await page.getByRole("button", { name: "Refresh known" }).click();
    await expectSitsOn(page, "[data-tour=refresh]");
  });
});

test.describe("small phone", () => {
  test.use({ viewport: { width: 332, height: 700 } });
  test("hidden when his element is scrolled out of a sideways strip", async ({ page }) => {
    await page.goto("/");
    // Today's layout has no sideways strip around the modes (the old aside rule no longer applies),
    // so the test turns the mode list into one: the hiding logic is the same for any clipping strip.
    await page.evaluate(() => {
      const list = document.querySelector("[data-tour=mode-learn]")!.parentElement!;
      list.setAttribute("data-test-strip", "");
      Object.assign(list.style, { display: "flex", overflowX: "auto", maxWidth: "160px" });
      for (const b of Array.from(list.children) as HTMLElement[]) b.style.flex = "0 0 140px";
    });
    await tapOn(page, "[data-tour=mode-learn]");
    await landed(page);
    await page.evaluate(() => {
      const strip = document.querySelector<HTMLElement>("[data-test-strip]")!;
      strip.scrollLeft = strip.scrollWidth;
    });
    await page.waitForTimeout(200);
    expect(await seat(page)).toBeNull();
    await page.evaluate(() => (document.querySelector<HTMLElement>("[data-test-strip]")!.scrollLeft = 0));
    await page.waitForTimeout(200);
    expect(await seat(page)).not.toBeNull();
  });
});
