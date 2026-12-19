import { test, expect } from "./fixtures";

// The gate only acts on *.github.io; __wortlyGateHost pretends the page is there.
const pretendGithubPages = () => {
  (window as unknown as { __wortlyGateHost: string }).__wortlyGateHost = "evanveliky-max.github.io";
};

test.describe("desktop gate: computer", () => {
  test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 800 } });

  test("shows the phone screen with a QR code instead of the app", async ({ page }) => {
    await page.addInitScript(pretendGithubPages);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Wortly is made for phones" })).toBeVisible();
    await expect(page.locator(".desktop-gate-qr svg")).toBeVisible();
    await expect(page.locator(".desktop-gate-link a")).toHaveAttribute("href", /localhost:4173\/$/);
    await expect(page.getByRole("button", { name: "Start session" })).toHaveCount(0);
  });

  test("?desktop=1 lets you in and is remembered; ?desktop=0 undoes it", async ({ page }) => {
    await page.addInitScript(pretendGithubPages);
    await page.goto("/?desktop=1");
    await expect(page.getByRole("button", { name: "Start session" })).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Start session" })).toBeVisible();
    await page.goto("/?desktop=0");
    await expect(page.getByRole("heading", { name: "Wortly is made for phones" })).toBeVisible();
  });

  test("not on GitHub Pages: no gate", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Start session" })).toBeVisible();
  });
});

test.describe("desktop gate: phone", () => {
  test("a phone on GitHub Pages gets the app", async ({ page }) => {
    await page.addInitScript(pretendGithubPages);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Start session" })).toBeVisible();
    await expect(page.locator(".desktop-gate")).toHaveCount(0);
  });
});
