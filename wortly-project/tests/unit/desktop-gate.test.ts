import { describe, expect, test } from "vitest";
import { desktopParam, isGatedHost, isPhoneOrTablet, shouldGate, type GateEnv } from "@/lib/desktop-gate";
import { DESKTOP_GATE_STRINGS } from "@/components/desktop-gate";

const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1";
const desktop: GateEnv = {
  hostname: "evanveliky-max.github.io",
  search: "",
  userAgent: MAC,
  maxTouchPoints: 0,
  coarsePointer: false,
  inClaude: false,
  desktopOk: false,
};

describe("desktop gate", () => {
  test("a computer on GitHub Pages is gated", () => {
    expect(shouldGate(desktop)).toBe(true);
  });
  test("phones and tablets are never gated", () => {
    expect(shouldGate({ ...desktop, userAgent: IPHONE, maxTouchPoints: 5, coarsePointer: true })).toBe(false);
    // iPad in desktop mode: Mac user agent, but touch points.
    expect(shouldGate({ ...desktop, maxTouchPoints: 5 })).toBe(false);
    expect(shouldGate({ ...desktop, userAgent: "Mozilla/5.0 (Linux; Android 14) Mobile" })).toBe(false);
    expect(isPhoneOrTablet({ userAgent: MAC, maxTouchPoints: 0, coarsePointer: true })).toBe(true);
  });
  test("only GitHub Pages: Claude, localhost and other hosts are not gated", () => {
    expect(isGatedHost("evanveliky-max.github.io")).toBe(true);
    expect(isGatedHost("EVANVELIKY-MAX.GITHUB.IO")).toBe(true);
    expect(shouldGate({ ...desktop, hostname: "localhost" })).toBe(false);
    expect(shouldGate({ ...desktop, hostname: "claude.ai" })).toBe(false);
    expect(shouldGate({ ...desktop, inClaude: true })).toBe(false);
  });
  test("escape hatch: ?desktop=1 and the remembered choice, ?desktop=0 undoes it", () => {
    expect(desktopParam("?desktop=1")).toBe("on");
    expect(desktopParam("?x=1&desktop=0")).toBe("off");
    expect(desktopParam("")).toBeNull();
    expect(shouldGate({ ...desktop, search: "?desktop=1" })).toBe(false);
    expect(shouldGate({ ...desktop, desktopOk: true })).toBe(false);
    expect(shouldGate({ ...desktop, desktopOk: true, search: "?desktop=0" })).toBe(true);
  });
  test("texts exist in English and Ukrainian", () => {
    for (const key of Object.keys(DESKTOP_GATE_STRINGS.en) as (keyof typeof DESKTOP_GATE_STRINGS.en)[]) {
      expect(DESKTOP_GATE_STRINGS.en[key].length).toBeGreaterThan(0);
      expect(DESKTOP_GATE_STRINGS.uk[key]).toMatch(/[а-яіїєґ]/i);
    }
  });
});
