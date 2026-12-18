import { describe, expect, test } from "vitest";
import { isBackupPayload } from "@/lib/backup";

describe("isBackupPayload", () => {
  const valid = { format: "wortly-backup", version: 1, exportedAt: "2026-12-18T10:00:00Z", data: {} };
  test("accepts a real backup shape", () => {
    expect(isBackupPayload(valid)).toBe(true);
    expect(isBackupPayload({ ...valid, data: { "wortly-progress-v4": "{}" } })).toBe(true);
  });
  test("rejects anything else", () => {
    expect(isBackupPayload(null)).toBe(false);
    expect(isBackupPayload(undefined)).toBe(false);
    expect(isBackupPayload("wortly-backup")).toBe(false);
    expect(isBackupPayload({})).toBe(false);
    expect(isBackupPayload([])).toBe(false);
    expect(isBackupPayload({ ...valid, format: "other" })).toBe(false);
    expect(isBackupPayload({ ...valid, version: 2 })).toBe(false);
    expect(isBackupPayload({ ...valid, data: null })).toBe(false);
    expect(isBackupPayload({ ...valid, data: "x" })).toBe(false);
  });
});
