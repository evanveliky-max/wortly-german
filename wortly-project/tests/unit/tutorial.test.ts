import { describe, expect, test } from "vitest";
import {
  TOUR_STEPS,
  TUTORIAL_KEY,
  TUTORIAL_UI_STRINGS,
  readTutorialState,
  tutorialEntry,
  writeTutorialState,
} from "@/lib/tutorial";
import { UI_UK } from "@/lib/i18n";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe("tutorial state", () => {
  test("no saved state shows the intro", () => {
    expect(tutorialEntry(readTutorialState(memory()))).toBe("intro");
  });
  test("done and skipped hide it", () => {
    for (const status of ["done", "skipped"] as const) {
      const s = memory();
      writeTutorialState(s, status, new Date("2026-12-18T00:00:00Z"));
      expect(JSON.parse(s.data[TUTORIAL_KEY])).toEqual({ version: 1, status, at: "2026-12-18T00:00:00.000Z" });
      expect(tutorialEntry(readTutorialState(s))).toBe("none");
    }
  });
  test("corrupted value shows the intro again", () => {
    for (const raw of ["{", "null", '"done"', '{"version":1,"status":"maybe"}']) {
      expect(tutorialEntry(readTutorialState(memory({ [TUTORIAL_KEY]: raw })))).toBe("intro");
    }
  });
  test("storage that throws does not break", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readTutorialState(broken)).toBeNull();
    expect(() => writeTutorialState(broken, "done")).not.toThrow();
  });
});

describe("tour steps", () => {
  test("ids are unique", () => {
    const ids = TOUR_STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  test("every string has a Ukrainian translation", () => {
    expect(TUTORIAL_UI_STRINGS.filter((s) => !UI_UK[s])).toEqual([]);
  });
});
