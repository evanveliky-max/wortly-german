import { test, expect } from "./fixtures";
import { markWords, openSettings } from "./helpers";
import { DATA_KEYS } from "../../lib/backup";
import { writeFileSync, mkdtempSync, readFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import type { Page } from "@playwright/test";

const readData = (page: Page) =>
  page.evaluate((keys) => Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)])), [...DATA_KEYS]);
const summary = (page: Page) => page.locator(".status-summary").innerText();

async function settingsItem(page: Page, name: string) {
  await openSettings(page);
  return page.getByRole("button", { name });
}

test.describe("backup and restore", () => {
  test("round trip: download, wipe everything, restore, same data", async ({ page }) => {
    await markWords(page, "Learning", 3);
    await page.waitForTimeout(800); // let the app finish saving
    const before = await readData(page);
    const summaryBefore = await summary(page);
    expect(summaryBefore).toMatch(/3\s*learning/);
    expect(before["wortly-progress-v4"]).toBeTruthy();

    // Download
    const downloadPromise = page.waitForEvent("download");
    await (await settingsItem(page, "Download backup")).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^wortly-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const file = join(mkdtempSync(join(tmpdir(), "wortly-")), "backup.json");
    await download.saveAs(file);
    const payload = JSON.parse(readFileSync(file, "utf8"));
    expect(payload.format).toBe("wortly-backup");
    expect(payload.data["wortly-progress-v4"]).toBe(before["wortly-progress-v4"]);

    // Wipe, then confirm the app really lost the progress
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.locator(".status-summary")).toContainText(/0\s*learning/);

    await openSettings(page);
    // Restore (the app reloads itself about 350 ms later)
    await page.locator('input[aria-label="Restore Wortly backup file"]').setInputFiles(file);
    await page.waitForFunction(() => !!localStorage.getItem("wortly-pre-import-backup-v1"));
    await page.waitForLoadState("load");
    await expect(page.locator(".status-summary")).toContainText(/3\s*learning/);
    await page.waitForTimeout(800);

    const after = await readData(page);
    // On the first load after a restore the app adds missing counters (correct, mistakes,
    // accuracySum, accuracyCount) to each item. So compare: everything that was saved
    // before must still be there with the same value.
    const progressBefore = JSON.parse(before["wortly-progress-v4"]!);
    const progressAfter = JSON.parse(after["wortly-progress-v4"]!);
    expect(Object.keys(progressAfter).sort()).toEqual(Object.keys(progressBefore).sort());
    for (const id of Object.keys(progressBefore)) expect(progressAfter[id]).toMatchObject(progressBefore[id]);
    expect(await summary(page)).toBe(summaryBefore);
  });

  test("an invalid file is rejected and changes nothing", async ({ page }) => {
    await markWords(page, "Learning", 2);
    await page.waitForTimeout(800);
    const before = await readData(page);
    const bad = join(mkdtempSync(join(tmpdir(), "wortly-")), "bad.json");
    writeFileSync(bad, JSON.stringify({ format: "something-else", version: 1, data: {} }));
    await openSettings(page);
    await page.locator('input[aria-label="Restore Wortly backup file"]').setInputFiles(bad);
    await expect(page.getByText("That file is not a valid Wortly backup")).toBeVisible();
    expect(await readData(page)).toEqual(before);
    expect(await page.evaluate(() => localStorage.getItem("wortly-pre-import-backup-v1"))).toBeNull();
  });
});

test.describe("migration from older saves", () => {
  test("wortly-progress-v3 data appears in v4 with the right statuses", async ({ page }) => {
    await page.addInitScript(() => {
      if (localStorage.getItem("wortly-progress-v4")) return;
      localStorage.setItem(
        "wortly-progress-v3",
        JSON.stringify({
          // all required modes passed (meaning, recall, forms for a noun with a plural) -> known
          "goethe-noun-kreditkarte": { seen: 5, earned: 5, possible: 5, passed: { meaning: true, recall: true, forms: true } },
          // only one mode passed -> learning
          "goethe-verb-sich-anmelden": { seen: 3, earned: 2, possible: 3, passed: { meaning: true } },
          // last answer not perfect (old fields lastEarned/lastPossible) -> needs practice
          "goethe-verb-sich-treffen": { seen: 2, earned: 1, possible: 2, lastEarned: 1, lastPossible: 2, passed: {} },
        }),
      );
    });
    await page.goto("/");
    await expect(page.locator(".status-summary")).toContainText(/1\s*known/);
    await expect(page.locator(".status-summary")).toContainText(/1\s*learning/);
    await expect(page.locator(".status-summary")).toContainText(/1\s*need/);
    await page.waitForTimeout(800);
    const v4 = await page.evaluate(() => JSON.parse(localStorage.getItem("wortly-progress-v4") || "{}"));
    expect(v4["goethe-noun-kreditkarte"].status).toBe("known");
    expect(v4["goethe-verb-sich-anmelden"].status).toBe("learning");
    expect(v4["goethe-verb-sich-treffen"].status).toBe("needs");
  });
});
