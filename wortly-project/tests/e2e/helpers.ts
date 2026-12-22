import { expect, type Locator, type Page } from "@playwright/test";

// Ask the app to mark the first `count` words with a status from the Word bank.
export async function markWords(page: Page, status: "Learning" | "Known", count: number) {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word bank" }).click();
  for (let i = 0; i < count; i++) {
    await page.locator(".card-status-button").nth(i).click();
    await page.getByRole("menuitem", { name: status }).click();
  }
  await page.getByRole("tab", { name: "Practice" }).click();
  // Toasts are made click-through in fixtures.ts, so no wait is needed here.
}

// The practice card smooth-scrolls to the result after Check. Wait until it stops moving.
export async function waitForScrollEnd(page: Page) {
  await page.waitForFunction(
    () => {
      const card = document.querySelector<HTMLElement>(".session-window .practice-card");
      if (!card) return true;
      const w = window as unknown as { __lastTop?: number; __same?: number };
      if (w.__lastTop === card.scrollTop) w.__same = (w.__same ?? 0) + 1;
      else w.__same = 0;
      w.__lastTop = card.scrollTop;
      return (w.__same ?? 0) >= 3;
    },
    undefined,
    { polling: 100, timeout: 3000 },
  ).catch(() => undefined);
}

// The full-page Settings (components/app/SettingsPage.tsx).
export async function openSettings(page: Page) {
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("menuitem", { name: "Other settings" }).click();
  await expect(page.locator(".settings-page")).toBeVisible();
}

export async function chooseMode(page: Page, mode: string) {
  await page.locator(".practice-mode-list>button").nth(2).click();
  await page.getByRole("menuitem", { name: mode }).click();
}

export async function startSession(page: Page) {
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page.locator(".session-window")).toBeVisible();
}

export const sessionWindow = (page: Page) => page.locator(".session-window");
export const primaryCheck = (page: Page) => page.locator(".session-window .practice-card .primary-action").first();
export const nextButton = (page: Page) => page.locator(".session-window .result-actions > button:last-child");
export const counter = (page: Page) => page.locator(".session-progress-actions strong").first();

// Fill every enabled text field, choose the first article if there is a picker, then Check.
export async function answerAndCheck(page: Page) {
  // After Next the old card fades out (about 150 ms). Wait for the new question's fields first.
  await page
    .locator(".session-window .practice-card input:enabled, .session-window .practice-card .article-picker button:enabled")
    .first()
    .waitFor({ timeout: 5000 });
  for (const input of await page.locator(".session-window .practice-card input").all()) {
    if (await input.isEnabled()) await input.fill("abc");
  }
  if ((await page.locator(".article-picker button").count()) > 0) {
    await page.locator(".article-picker button").first().click();
  }
  // Past tense (Perfekt) also needs the helping verb: haben or sein.
  if ((await page.locator(".past-helper button").count()) > 0) {
    await page.locator(".past-helper button").first().click();
  }
  await primaryCheck(page).click();
  await waitForScrollEnd(page);
}

// Horizontal position of the char inside its progress bar, in px.
export async function charLeft(page: Page): Promise<number> {
  return page.evaluate(() => {
    const slot = document.querySelector(".char-slot")!.getBoundingClientRect();
    const bar = document.querySelector(".progress-run")!.getBoundingClientRect();
    return Math.round(slot.left - bar.left);
  });
}

export async function bottomOf(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element not visible");
  return Math.round(box.y + box.height);
}
