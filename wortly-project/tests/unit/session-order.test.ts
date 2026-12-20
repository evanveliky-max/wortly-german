import { describe, expect, it } from "vitest";
import { nextSessionOrder, seedCount, withSeedCount } from "@/lib/session-order";

const range = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);
// A simple seeded shuffle for the tests.
const shuffle = (ids: string[], seed: number) => {
  const out = [...ids];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

describe("nextSessionOrder", () => {
  it("keeps the shuffle when there is no previous session", () => {
    expect(nextSessionOrder(["a", "b", "c"], null, 15)).toEqual(["a", "b", "c"]);
  });

  it("no word keeps its place and the first word changes (one round)", () => {
    for (let n = 2; n <= 15; n++) {
      for (let seed = 1; seed < 60; seed++) {
        const previous = shuffle(range(n), seed * 7);
        const next = nextSessionOrder(shuffle(range(n), seed), previous, 15);
        expect([...next].sort()).toEqual([...previous].sort());
        next.forEach((id, i) => expect(id).not.toBe(previous[i]));
      }
    }
  });

  it("the previous first round goes last, the others move up", () => {
    const previous = range(40);
    for (let seed = 1; seed < 30; seed++) {
      const next = nextSessionOrder(shuffle(range(40), seed), previous, 15);
      expect(new Set(next.slice(0, 15))).toEqual(new Set(previous.slice(15, 30)));
      expect(new Set(next.slice(25))).toEqual(new Set(previous.slice(0, 15)));
      next.forEach((id, i) => expect(id).not.toBe(previous[i]));
    }
  });

  it("words not in the previous session come first", () => {
    const next = nextSessionOrder(["x", "a", "b", "c"], ["a", "b", "c"], 15);
    expect(next[0]).toBe("x");
  });

  it("the seed counts restarts", () => {
    expect(seedCount("abc-def")).toBe(0);
    expect(seedCount(withSeedCount("abc-def", 3))).toBe(3);
  });
});
