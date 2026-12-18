import { test as base, expect } from "@playwright/test";

// Every test fails if the page throws an uncaught error.
// `freshUser: true` (test.use) keeps the first-run intro; every other test starts with the tutorial already seen.
export const test = base.extend<{ freshUser: boolean }>({
  freshUser: [false, { option: true }],
  page: async ({ page, freshUser }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // Toasts never auto-dismiss under touch emulation and would block taps: make them click-through.
    await page.addInitScript(() => {
      const add = () => {
        const style = document.createElement("style");
        style.textContent = "[data-sonner-toaster],[data-sonner-toaster] *{pointer-events:none!important}";
        document.head.appendChild(style);
      };
      if (document.head) add();
      else document.addEventListener("DOMContentLoaded", add);
    });
    if (!freshUser)
      await page.addInitScript(() => {
        try {
          if (!localStorage.getItem("wortly-tutorial-v1"))
            localStorage.setItem("wortly-tutorial-v1", JSON.stringify({ version: 1, status: "done", at: "test" }));
        } catch {}
      });
    await use(page);
    expect(errors, "uncaught page errors").toEqual([]);
  },
});

export { expect };
