import { afterEach, describe, expect, test, vi } from "vitest";
import { browserLocale } from "@/lib/locale";

function setup(storage: Record<string, string>, languages: string[]) {
  vi.stubGlobal("window", { localStorage: { getItem: (k: string) => storage[k] ?? null } });
  vi.stubGlobal("navigator", { languages, language: languages[0] });
}

afterEach(() => vi.unstubAllGlobals());

describe("browserLocale", () => {
  test("without a browser window it is English", () => {
    vi.stubGlobal("window", undefined);
    expect(browserLocale()).toBe("en");
  });
  test("Ukrainian browser gives uk, others give en", () => {
    setup({}, ["uk-UA"]);
    expect(browserLocale()).toBe("uk");
    setup({}, ["uk"]);
    expect(browserLocale()).toBe("uk");
    setup({}, ["de-DE", "en-US"]);
    expect(browserLocale()).toBe("en");
  });
  test("Russian browser also gives uk (current behaviour)", () => {
    setup({}, ["ru-RU"]);
    expect(browserLocale()).toBe("uk");
  });
  test("a saved language beats the browser, and a manual choice beats both", () => {
    setup({ "wortly-locale": "en" }, ["uk-UA"]);
    expect(browserLocale()).toBe("en");
    setup({ "wortly-locale": "en", "wortly-locale-user-selected": "uk" }, ["en-US"]);
    expect(browserLocale()).toBe("uk");
  });
});
