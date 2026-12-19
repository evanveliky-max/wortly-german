import { test, expect } from "./fixtures";
import { markWords, chooseMode, startSession, answerAndCheck, nextButton } from "./helpers";
import { mkdtempSync, readFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import type { Page } from "@playwright/test";

// A 4x4 red PNG.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC",
  "base64",
);
const photoKeys = (page: Page) =>
  page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("wortly-img-v1-")));

async function addWordWithPhoto(page: Page, german: string) {
  await page.getByRole("button", { name: "Add word" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("German").fill(german);
  await dialog.getByLabel("English meaning").fill("test word");
  await dialog.getByTestId("word-photo-input").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: PNG });
  await expect(dialog.locator(".word-photo-preview")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Change photo" })).toBeVisible();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
}
async function bankCard(page: Page, german: string) {
  await page.getByRole("tab", { name: "Word bank" }).click();
  await page.locator(".bank-toolbar input").fill(german);
  return page.locator(".word-card").filter({ hasText: german }).first();
}

test.describe("word pictures", () => {
  test("built-in emoji in the Word bank", async ({ page }) => {
    await page.goto("/");
    const card = await bankCard(page, "Apfel");
    await expect(card.locator('[data-word-picture="emoji"]')).toHaveText("🍎");
  });

  test("Sort new words card shows the picture", async ({ page }) => {
    await page.goto("/");
    await startSession(page);
    const top = page.locator(".sort-deck > .practice-card.swipeable");
    let seen = false;
    for (let i = 0; i < 6 && !seen; i++) {
      seen = (await top.locator(".sort-card [data-word-picture]").count()) > 0;
      if (!seen) {
        await page.locator(".sort-actions button").first().click();
        await page.waitForTimeout(450);
      }
    }
    expect(seen).toBe(true);
    await expect(top.locator(".sort-card [data-word-picture]")).toBeVisible();
  });

  test("Meaning mode: no picture before Check, picture in the result", async ({ page }) => {
    await markWords(page, "Learning", 6);
    await chooseMode(page, "Meaning");
    await startSession(page);
    const card = page.locator(".session-window .practice-card");
    let found = false;
    for (let i = 0; i < 6 && !found; i++) {
      await expect(card.locator("[data-word-picture]")).toHaveCount(0);
      await answerAndCheck(page);
      found = (await card.locator(".result-answer-line [data-word-picture]").count()) > 0;
      if (!found) await nextButton(page).click();
    }
    expect(found).toBe(true);
  });

  test("own photo: add, shown, survives reload, remove", async ({ page }) => {
    await page.goto("/");
    await addWordWithPhoto(page, "Fotowort");
    expect(await photoKeys(page)).toHaveLength(1);
    const stored = await page.evaluate((k) => localStorage.getItem(k), (await photoKeys(page))[0]);
    expect(stored).toMatch(/^data:image\/(webp|jpeg);base64,/);
    let card = await bankCard(page, "Fotowort");
    await expect(card.locator('[data-word-picture="photo"] img')).toBeVisible();

    await page.reload();
    card = await bankCard(page, "Fotowort");
    await expect(card.locator('[data-word-picture="photo"] img')).toBeVisible();

    await card.getByRole("button", { name: /^Edit / }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator(".word-photo-preview")).toBeVisible();
    await dialog.getByRole("button", { name: "Remove photo" }).click();
    await expect(dialog.locator(".word-photo-preview")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    expect(await photoKeys(page)).toHaveLength(0);
    await expect(card.locator("[data-word-picture]")).toHaveCount(0);
  });

  test("own photo replaces a built-in emoji; closing without Save keeps nothing", async ({ page }) => {
    await page.goto("/");
    let card = await bankCard(page, "Apfel");
    await card.getByRole("button", { name: /^Edit / }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByTestId("word-photo-input").setInputFiles({ name: "p.png", mimeType: "image/png", buffer: PNG });
    await expect(dialog.locator(".word-photo-preview")).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    expect(await photoKeys(page)).toHaveLength(0);
    await expect(card.locator('[data-word-picture="emoji"]')).toHaveText("🍎");

    await card.getByRole("button", { name: /^Edit / }).click();
    await dialog.getByTestId("word-photo-input").setInputFiles({ name: "p.png", mimeType: "image/png", buffer: PNG });
    await dialog.getByRole("button", { name: "Save" }).click();
    card = await bankCard(page, "Apfel");
    await expect(card.locator('[data-word-picture="photo"] img')).toBeVisible();
    expect(await photoKeys(page)).toEqual(["wortly-img-v1-goethe-noun-apfel"]);
  });

  test("SVG files are refused", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Add word" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByTestId("word-photo-input").setInputFiles({
      name: "x.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>window.__pwned=1</script></svg>'),
    });
    await expect(page.getByText("Please choose a photo")).toBeVisible();
    await expect(dialog.locator(".word-photo-preview")).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
  });

  test("backup includes photos and restores them", async ({ page }) => {
    await page.goto("/");
    await addWordWithPhoto(page, "Sicherung");
    await page.waitForTimeout(800);
    const [key] = await photoKeys(page);
    const value = await page.evaluate((k) => localStorage.getItem(k), key);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("menuitem", { name: "Download backup" }).click();
    const file = join(mkdtempSync(join(tmpdir(), "wortly-")), "backup.json");
    await (await downloadPromise).saveAs(file);
    const payload = JSON.parse(readFileSync(file, "utf8"));
    expect(payload.data[key]).toBe(value);

    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('input[aria-label="Restore Wortly backup file"]').setInputFiles(file);
    await page.waitForFunction(() => !!localStorage.getItem("wortly-pre-import-backup-v1"));
    await page.waitForLoadState("load");
    await page.waitForFunction((k) => !!localStorage.getItem(k), key);
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(value);
    // The safety copy made before a restore leaves photos out (too big for it).
    const safety = await page.evaluate(() => localStorage.getItem("wortly-pre-import-backup-v1"));
    expect(safety).not.toContain("wortly-img-v1-");
    const card = await bankCard(page, "Sicherung");
    await expect(card.locator('[data-word-picture="photo"] img')).toBeVisible();
  });
});
