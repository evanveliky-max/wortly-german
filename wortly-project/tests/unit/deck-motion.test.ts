import { expect, test } from "vitest";
import { CARD_FLY_MIN_MS, CARD_FLY_MS, flyTime } from "@/lib/deck-motion";

test("a button or a slow release takes the full time, a flick flies at the finger's speed within limits", () => {
  expect(flyTime(400, 0)).toBe(CARD_FLY_MS);
  expect(flyTime(400, 0.5)).toBe(CARD_FLY_MS);
  expect(flyTime(400, 2)).toBe(200);
  expect(flyTime(400, 20)).toBe(CARD_FLY_MIN_MS);
});
