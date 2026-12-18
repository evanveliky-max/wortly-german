import { test as base, expect } from "@playwright/test";

// Every test fails if the page throws an uncaught error.
export const test = base.extend({
  page: async ({ page }, use) => {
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
    await use(page);
    expect(errors, "uncaught page errors").toEqual([]);
  },
});

export { expect };
