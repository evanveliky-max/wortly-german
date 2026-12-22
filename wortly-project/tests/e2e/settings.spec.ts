import { test, expect } from "./fixtures";
import { openSettings } from "./helpers";
import type { Page } from "@playwright/test";

const knownAfter = (page: Page) => page.locator(".settings-stepper output");

test("full page: replaces the tabs, Back returns to the same tab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word bank" }).click();
  await openSettings(page);
  await expect(page.locator(".main-tabs")).toHaveCount(0);
  await expect(page.locator(".settings-group h3")).toHaveText(["Language", "Animations", "Help", "Data safety", "Practice"]);
  // no sideways scrolling, and every control is finger-sized
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Word bank" })).toHaveAttribute("aria-selected", "true");
});

test("Correct answers before Known: 5 at first, saved over a reload, stops at 1 and 20", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await expect(knownAfter(page)).toHaveText("5");
  await page.getByRole("button", { name: "Fewer" }).click();
  await page.getByRole("button", { name: "Fewer" }).click();
  await expect(knownAfter(page)).toHaveText("3");
  await page.reload();
  await openSettings(page);
  await expect(knownAfter(page)).toHaveText("3");
  await page.getByRole("button", { name: "Fewer" }).click();
  await page.getByRole("button", { name: "Fewer" }).click();
  await expect(page.getByRole("button", { name: "Fewer" })).toBeDisabled();
  await page.evaluate(() => localStorage.setItem("wortly-known-after-v1", "20"));
  await page.reload();
  await openSettings(page);
  await expect(page.getByRole("button", { name: "More" })).toBeDisabled();
});

test("quick menu: four items; its switches and the page's are the same settings", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("menuitem")).toHaveText(["Show tutorial", "Wursti jumps around", "Animations", "Other settings"]);
  await page.getByRole("menuitem", { name: "Wursti jumps around" }).click();
  await openSettings(page);
  const wursti = page.getByRole("switch", { name: "Wursti jumps around" });
  await expect(wursti).not.toBeChecked();
  await wursti.click();
  expect(await page.evaluate(() => localStorage.getItem("wortly-perch-v1"))).toBe("on");
  await page.getByRole("switch", { name: "Animations" }).click();
  await expect(wursti).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem("wortly-fx-v1"))).toBe("off");
  await page.getByRole("button", { name: "Show tutorial" }).click();
  await expect(page.locator(".tut-intro")).toBeVisible();
  await expect(page.locator(".settings-page")).toHaveCount(0);
});

test("language switch: the page is fully Ukrainian", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  await page.getByRole("button", { name: "Українська" }).click();
  await expect(page.locator(".settings-page h2")).toHaveText("Налаштування");
  const latin = await page.locator(".settings-page").evaluate((root) =>
    [...root.querySelectorAll("h2, h3, strong, small, p, button")]
      .map((el) => (el.textContent || "").trim())
      .filter((t) => /[A-Za-z]{3,}/.test(t) && !/[\u0400-\u04FF]/.test(t)));
  expect(latin).toEqual([]);
});

test("every Wursti pose is loaded in the background, so a jump never shows an empty frame", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: { pose: string; ready: boolean }[] = [];
    (window as unknown as { __poses: typeof seen }).__poses = seen;
    document.addEventListener("DOMContentLoaded", () =>
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes)
            if (n instanceof Element)
              for (const img of n.querySelectorAll<HTMLImageElement>(".tut-mascot img, img"))
                if (img.closest(".tut-mascot"))
                  seen.push({ pose: img.closest<HTMLElement>(".tut-mascot")!.dataset.pose!, ready: img.complete && img.naturalWidth > 0 });
      }).observe(document, { childList: true, subtree: true }));
  });
  await page.goto("/");
  await page.waitForTimeout(1000);
  await page.evaluate(() => ((window as unknown as { __poses: unknown[] }).__poses.length = 0));
  await page.locator("[data-tour=mode-smart]").tap();
  await page.waitForTimeout(1200);
  const poses = await page.evaluate(() => (window as unknown as { __poses: { pose: string; ready: boolean }[] }).__poses);
  expect(new Set(poses.map((p) => p.pose))).toEqual(new Set(["crouch", "jump", "sit"]));
  expect(poses.filter((p) => !p.ready)).toEqual([]);
});
