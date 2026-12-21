// Characterisation tests for lib/rounds.ts (session progress and rounds of 15 words).
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { ROUND_SIZE } from "@/app/config";
import { sessionRounds } from "@/lib/rounds";

const words = (n: number) => GOETHE_WORDS.slice(0, n);
const base = { mode: "meaning" as const, refreshTotal: 0, sessionOpen: true, roundAck: 0 };

describe("sessionRounds", () => {
  test("15 words or fewer is one round, never a break", () => {
    const pool = words(10);
    const queue = pool.slice(4);
    const r = sessionRounds({ ...base, pool, queue, question: queue[0] });
    expect(r).toMatchObject({ sessionTotal: 10, sessionCompleted: 4, inRounds: false, roundBreak: false, roundTotal: 10, roundNumber: 1, roundCount: 1 });
    expect(r.roundProgress).toBeCloseTo(40);
  });

  test("a break after each full round until it is acknowledged", () => {
    const pool = words(40);
    const queue = pool.slice(ROUND_SIZE);
    const r = sessionRounds({ ...base, pool, queue, question: queue[0] });
    expect(r).toMatchObject({ inRounds: true, roundBreak: true, roundStart: 0, roundNumber: 1, roundCount: 3, roundCompleted: 15, roundTotal: 15 });
    const after = sessionRounds({ ...base, pool, queue, question: queue[0], roundAck: ROUND_SIZE });
    expect(after).toMatchObject({ roundBreak: false, roundStart: 15, roundNumber: 2, roundCompleted: 0, roundTotal: 15 });
  });

  test("the last round holds the rest, and no break when the window is closed", () => {
    const pool = words(40);
    const queue = pool.slice(32);
    expect(sessionRounds({ ...base, pool, queue, question: queue[0] })).toMatchObject({ roundStart: 30, roundNumber: 3, roundTotal: 10, roundCompleted: 2 });
    const closed = sessionRounds({ ...base, sessionOpen: false, pool, queue: pool.slice(30), question: pool[30] });
    expect(closed.roundBreak).toBe(false);
  });

  test("Refresh known counts from its own total", () => {
    const queue = words(5);
    const r = sessionRounds({ ...base, mode: "refresh", refreshTotal: 20, pool: [], queue, question: queue[0] });
    expect(r).toMatchObject({ sessionTotal: 20, sessionCompleted: 15, sessionProgress: 75, roundBreak: true });
  });
});
