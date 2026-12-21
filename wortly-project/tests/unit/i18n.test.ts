import { describe, expect, test } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import ts from "typescript";
import { UI_UK } from "@/lib/i18n";

// Keys as written in the source: the runtime object hides duplicates (the later one wins).
function sourceKeys(): string[] {
  const file = join(__dirname, "../../lib/i18n.ts");
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const keys: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name)))
      keys.push(node.name.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return keys;
}

const entries = Object.entries(UI_UK);

// Keys whose Ukrainian text is intentionally the same as the key (German examples, symbols, the language name itself).
const SAME_AS_KEY = ["Perfekt + war / hatte", "…", "Українська"];
// Values that are intentionally without Cyrillic letters.
const NO_CYRILLIC = ["Perfekt + war / hatte", "…", "…"];

describe("UI_UK (Ukrainian interface strings)", () => {
  test("is a big table (guards against accidental deletion)", () => {
    expect(entries.length).toBeGreaterThan(1000);
  });
  test("no key is written twice", () => {
    const keys = sourceKeys();
    expect(keys.length).toBe(entries.length);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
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
