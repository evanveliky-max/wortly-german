import { describe, expect, test } from "vitest";
import { readdirSync, readFileSync, statSync } from "fs";
import { join, relative } from "path";

// AGENTS.md rule 10: one job per file. Code files stay under LIMIT lines.
// Files already over the limit are in CEILING and may only shrink (a ratchet).
// When a file shrinks, lower its ceiling in the same change.

const ROOT = join(__dirname, "../..");
const LIMIT = 300;
const SCAN = ["app", "lib", "components", "hooks", "main.tsx", "persist.ts"];
const SKIP_DIRS = ["components/ui"]; // shadcn components, vendored
const EXTENSIONS = [".ts", ".tsx", ".css"];

// Pure data tables: exempt from the limit.
const EXEMPT = [
  "app/words/source-words.ts",
  "app/word-emoji.ts",
  "app/verb-forms.ts",
  "app/separable-prompts.ts",
  "app/tips-data.ts",
  "app/word-tips.ts",
  "app/words/meaning-fixes.ts",
  "lib/i18n.ts",
  "lib/uk-meanings.ts",
];

// Over the limit today. Lower these as the files shrink; remove an entry once its file is under LIMIT.
const CEILING: Record<string, number> = {
  "components/perch/Perch.tsx": 352,
  "components/tutorial/Tutorial.tsx": 322,
};
// A ceiling may be at most this far above the file before the test asks to lower it.
const SLACK = 20;

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (statSync(full).isFile()) return EXTENSIONS.some((e) => path.endsWith(e)) ? [path] : [];
  if (SKIP_DIRS.includes(path)) return [];
  return readdirSync(full).flatMap((name) => files(relative(ROOT, join(full, name))));
}

const lines = (path: string) => readFileSync(join(ROOT, path), "utf8").replace(/\n$/, "").split("\n").length;
const all = SCAN.flatMap(files).filter((f) => !EXEMPT.includes(f));

describe("file size (AGENTS.md rule 10)", () => {
  test(`code files stay under ${LIMIT} lines`, () => {
    const over = all
      .filter((f) => !(f in CEILING) && lines(f) > LIMIT)
      .map((f) => `${f}: ${lines(f)} lines (split it, see "Splitting safely" in AGENTS.md)`);
    expect(over).toEqual([]);
  });

  test("files over the limit do not grow", () => {
    const grown = Object.entries(CEILING)
      .filter(([f, max]) => lines(f) > max)
      .map(([f, max]) => `${f}: ${lines(f)} lines, ceiling ${max}`);
    expect(grown).toEqual([]);
  });

  test("ceilings follow files that shrank", () => {
    const stale = Object.entries(CEILING)
      .filter(([f, max]) => max - lines(f) > SLACK || lines(f) <= LIMIT)
      .map(([f, max]) =>
        lines(f) <= LIMIT
          ? `${f}: ${lines(f)} lines, now under ${LIMIT}: remove it from CEILING`
          : `${f}: ${lines(f)} lines, ceiling ${max}: lower the ceiling to ${lines(f)}`,
      );
    expect(stale).toEqual([]);
  });

  test("every listed file exists", () => {
    const missing = Object.keys(CEILING).filter((f) => {
      try {
        return !statSync(join(ROOT, f)).isFile();
      } catch {
        return true;
      }
    });
    expect(missing).toEqual([]);
  });
});
