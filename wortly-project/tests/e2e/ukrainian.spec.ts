import { test, expect } from "./fixtures";
import { answerAndCheck, nextButton, primaryCheck } from "./helpers";
import type { Page } from "@playwright/test";

// English labels that must never show in the Ukrainian interface (exact text of a button, tab or heading).
const ENGLISH_LABELS = [
  "Practice", "Word bank", "Refresh known", "Start session", "Check", "Next", "Skip word",
  "Session complete", "Done",
];

type Seen = { where: string; labels: string[]; latinOnly: string[] };
const seen: Seen[] = [];

// Visible texts of buttons, tabs, menu items and headings, plus any other visible text without Cyrillic.
async function collect(page: Page, where: string) {
  const result = await page.evaluate(() => {
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const clean = (t: string) => t.replace(/\s+/g, " ").trim();
    const labels = [...document.querySelectorAll("button, h1, h2, h3, [role=tab], [role=menuitem], .eyebrow")]
      .filter(visible).map((el) => clean((el as HTMLElement).innerText || "")).filter(Boolean);
    const latinOnly = [...document.querySelectorAll("button, h1, h2, h3, p, small, span, label, strong, li")]
      .filter((el) => visible(el) && el.children.length === 0)
      .map((el) => clean(el.textContent || ""))
      .filter((t) => /[A-Za-z]{2,}/.test(t) && !/[\u0400-\u04FF]/.test(t));
    return { labels: [...new Set(labels)], latinOnly: [...new Set(latinOnly)] };
  });
  seen.push({ where, ...result });
  const bad = result.labels.filter((t) => ENGLISH_LABELS.includes(t));
  expect.soft(bad, `English labels on "${where}"`).toEqual([]);
}

test("Ukrainian interface: no English labels on the main screens and in a session", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    localStorage.setItem("wortly-locale", "uk");
    localStorage.setItem("wortly-locale-user-selected", "uk");
  });
  await page.goto("/");
  await expect(page.locator(".main-tab").first()).toBeVisible();
  await collect(page, "Practice screen");

  // Word bank (tabs by position: Practice, Refresh known, Word bank)
  await page.locator(".main-tab").nth(2).click();
  await collect(page, "Word bank");
  for (let i = 0; i < 2; i++) {
    await page.locator(".card-status-button").nth(i).click();
    await page.locator('[role="menuitem"]').nth(1).click(); // Learning
  }
  await page.locator(".main-tab").nth(0).click();

  // Meaning mode (first item of the mode menu), start
  await page.locator(".practice-mode-list>button").nth(2).click();
  await collect(page, "Mode menu");
  await page.locator('[role="menuitem"]').first().click();
  await collect(page, "Start card");
  await page.locator(".session-start .primary-action").click();
  await expect(page.locator(".session-window")).toBeVisible();
  await collect(page, "Question");
  await expect(page.locator(".session-window .practice-card input").first()).toHaveAttribute("placeholder", "Введіть переклад");

  await answerAndCheck(page);
  await collect(page, "Result after Check");
  await nextButton(page).click();
  await answerAndCheck(page);
  await nextButton(page).click();
  await expect(page.locator(".session-window .session-complete")).toBeVisible();
  await collect(page, "Session complete screen");

  await page.locator(".session-window .session-complete button").last().click();
  await expect(page.locator(".session-window")).toHaveCount(0);
  await collect(page, "Start card after Done");

  // Report (does not fail): every visible text without Cyrillic, per screen
  const report = seen.map((s) => `${s.where}\n  buttons/headings: ${s.labels.join(" | ")}\n  Latin-only text: ${s.latinOnly.join(" | ") || "(none)"}`).join("\n\n");
  await testInfo.attach("ukrainian-texts.txt", { body: report, contentType: "text/plain" });
  console.log(report);
});

// The English interface has no points labels (decision in AGENTS.md). In Ukrainian, the Check button of
// the typing modes other than Meaning still says "Перевірити · до 2 балів" ("Check · up to 2 points"),
// because lib/i18n.ts defines "Check" twice and the later entry wins. Owner decides the fix.
const MODE_ITEMS = ["Meaning", "Recall", "Noun forms", "Conjugation", "Past tense", "Separable verbs"];
for (const [index, name] of MODE_ITEMS.entries()) {
  // Meaning is fine (it uses another key); the other five fail today, so they are fixme until the owner decides.
  const run = index === 0 ? test : test.fixme;
  run(`Ukrainian Check button has no points label: ${name}`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("wortly-locale", "uk");
      localStorage.setItem("wortly-locale-user-selected", "uk");
    });
    await page.goto("/");
    await page.locator(".main-tab").nth(2).click();
    for (let i = 0; i < 10; i++) {
      await page.locator(".card-status-button").nth(i).click();
      await page.locator('[role="menuitem"]').nth(1).click();
    }
    await page.locator(".main-tab").nth(0).click();
    await page.locator(".practice-mode-list>button").nth(2).click();
    await page.locator('[role="menuitem"]').nth(index).click();
    await page.locator(".session-start .primary-action").click();
    await expect(primaryCheck(page)).toBeVisible();
    expect(await primaryCheck(page).innerText()).not.toMatch(/бал/);
  });
}
