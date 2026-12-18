import { describe, expect, test } from "vitest";
import { UI_UK } from "@/lib/i18n";

const entries = Object.entries(UI_UK);

// Keys whose Ukrainian text is intentionally the same as the key (German examples, symbols, the language name itself).
const SAME_AS_KEY = ["Perfekt + war / hatte", "…", "Українська"];
// Values that are intentionally without Cyrillic letters.
const NO_CYRILLIC = ["Perfekt + war / hatte", "…", "…"];

describe("UI_UK (Ukrainian interface strings)", () => {
  test("is a big table (guards against accidental deletion)", () => {
    expect(entries.length).toBeGreaterThan(1000);
  });
  test("no value is empty", () => {
    expect(entries.filter(([, v]) => !v.trim()).map(([k]) => k)).toEqual([]);
  });
  test("no value equals its English key except the allow-list", () => {
    const same = entries.filter(([k, v]) => k === v).map(([k]) => k);
    expect(same.sort()).toEqual([...SAME_AS_KEY].sort());
  });
  test("every value has Cyrillic letters except the allow-list", () => {
    const none = entries.filter(([, v]) => !/[\u0400-\u04FF]/.test(v)).map(([, v]) => v);
    expect(none.sort()).toEqual([...NO_CYRILLIC].sort());
  });
});
