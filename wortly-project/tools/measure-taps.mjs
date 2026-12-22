// Measures how long the app takes to answer a tap (SMOOTH_PLAN.md). Run: npm run measure [-- --runs=3 --rate=4]
// Builds nothing: run `npm run build` first. It serves dist/, opens it in headless Chrome at phone size with 450 words
// of made-up progress and a slowed-down processor, and prints the median of the runs for each action:
//   wait  = from the finger going down until the changed screen is painted
//   block = longest stretch in which the page could not react, also after that first paint
//   saved = text written to localStorage
// The numbers compare two builds on the same machine. They say nothing exact about an iPhone.
import { chromium } from "@playwright/test";
import { createServer, preview } from "vite";
import { existsSync } from "fs";

const arg = (name, fallback) => Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback);
const RUNS = arg("runs", 3);
const RATE = arg("rate", 4);

async function madeUpProgress() {
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
  const { GOETHE_WORDS } = await server.ssrLoadModule("/app/word-data.ts");
  await server.close();
  const statuses = ["known", "known", "learning", "needs"];
  return JSON.stringify(Object.fromEntries(GOETHE_WORDS.slice(0, 450).map((w, i) => {
    const status = statuses[i % 4];
    return [w.id, { seen: 8, earned: 7, possible: 8, accuracySum: 7, accuracyCount: 8, statsVersion: 2, correct: 7, mistakes: 1, status, known: status === "known", passed: { meaning: true }, drillCorrect: { meaning: 3, recall: 3 } }];
  })));
}

const seed = await madeUpProgress();
const site = await preview({ preview: { port: 4187 }, logLevel: "error" });
const systemChrome = "/usr/bin/google-chrome";
const browser = await chromium.launch({ executablePath: existsSync(systemChrome) ? systemChrome : undefined, args: ["--no-sandbox"] });
const results = new Map();

async function run() {
  const context = await browser.newContext({ viewport: { width: 393, height: 700 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, locale: "en-US" });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.addInitScript((progress) => {
    if (!localStorage.getItem("wortly-progress-v4")) {
      localStorage.setItem("wortly-progress-v4", progress);
      localStorage.setItem("wortly-tutorial-v1", JSON.stringify({ version: 1, status: "done", at: "measure" }));
      localStorage.setItem("wortly-fx-v1", "on");
    }
    const m = (window.__m = { start: 0, end: 0, tasks: [], saved: 0 });
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      m.saved += String(v).length;
      return setItem.call(this, k, v);
    };
    new PerformanceObserver((list) => list.getEntries().forEach((e) => m.tasks.push(e.duration))).observe({ type: "longtask" });
    const painted = () => requestAnimationFrame(() => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => (m.end = performance.now());
      channel.port2.postMessage(0);
    });
    addEventListener("pointerdown", () => (m.start = performance.now()), true);
    addEventListener("pointerup", painted, true);
    addEventListener("click", painted, true);
    addEventListener("beforeinput", () => { m.start = performance.now(); painted(); }, true);
  }, seed);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE });
  const measure = async (name, action, settle = 300) => {
    await page.waitForTimeout(80);
    await page.evaluate(() => Object.assign(window.__m, { start: 0, end: 0, tasks: [], saved: 0 }));
    await action();
    await page.waitForTimeout(settle);
    const r = await page.evaluate(() => ({ wait: window.__m.end - window.__m.start, block: Math.max(0, ...window.__m.tasks), saved: window.__m.saved / 1024 }));
    results.set(name, [...(results.get(name) ?? []), r]);
  };
  const tab = (i) => page.locator(".main-tabs>*").nth(i).click();
  const mode = (i) => page.locator(".practice-mode-list>button").nth(i).click();
  const menuItem = () => page.locator("[role=menuitem]:not([data-disabled])");
  const field = () => page.locator(".session-window .practice-card input").first();

  await page.goto(site.resolvedUrls.local[0]);
  await page.locator(".session-start").waitFor();
  await page.waitForTimeout(800);
  await measure("Refresh known tab", () => tab(1));
  await measure("Practice tab", () => tab(0));
  await measure("Word bank tab", () => tab(2), 800);
  await measure("Word bank: search, one letter", () => page.locator(".bank-toolbar input").first().pressSequentially("h"), 500);
  await measure("Word bank: clear search", () => page.locator(".clear-bank-filters").click(), 500);
  await measure("Word bank: open status menu", () => page.locator(".card-status-button").first().click());
  await measure("Word bank: change status", () => menuItem().last().click());
  await measure("Word bank: Edit word", () => page.locator(".word-meta button").nth(1).click());
  await page.keyboard.press("Escape");
  await measure("Word bank: Show more", () => page.locator(".load-more-words button").click(), 800);
  await measure("Back to the Practice tab", () => tab(0));
  await measure("Smart mix", () => mode(1));
  await mode(2);
  await measure("Pick a drill", () => menuItem().first().click());
  await measure("Start session", () => page.locator(".session-start .primary-action").click(), 500);
  for (let i = 0; i < 2; i++) {
    await field().fill("abc");
    await measure("Check", () => page.locator(".session-window .practice-card .primary-action").first().click());
    // force: Next pulses, and Playwright would wait until it is still.
    await measure("Next", () => page.locator(".session-window .result-actions > button:last-child").click({ force: true }), 700);
  }
  await measure("Close session", () => page.locator(".session-close").click());
  await mode(0);
  await measure("Start sorting", () => page.locator(".session-start .primary-action").click(), 700);
  await measure("Sort: Add to learning", () => page.locator(".sort-actions button").last().click(), 700);
  await page.locator(".session-close").click();
  await page.locator(".header-backup-button").click();
  await measure("Open Settings page", () => menuItem().last().click());
  await context.close();
}

try {
  for (let i = 0; i < RUNS; i++) await run();
  const median = (list, key) => Math.round(list.map((r) => r[key]).sort((a, b) => a - b)[Math.floor(list.length / 2)]);
  console.log(`Median of ${RUNS} run(s), processor ${RATE}x slower\n\n| Action | wait (ms) | block (ms) | saved (KB) |\n|---|---|---|---|`);
  for (const [name, list] of results) console.log(`| ${name} | ${median(list, "wait")} | ${median(list, "block")} | ${median(list, "saved")} |`);
} finally {
  await browser.close();
  await site.close();
}
process.exit(0);
