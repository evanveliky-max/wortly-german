// Key formats are stored in localStorage: these tests freeze them.
import { beforeEach, describe, expect, test } from "vitest";
import { installMemoryStorage } from "./memory-storage";
import { hash, orderSeedFor, orderSessionKey, practiceSessionKey, renewOrderSeed, scoreSessionKey, seededHash, lastRefreshRound } from "@/lib/session-keys";
import { seedCount } from "@/lib/session-order";

let store: Map<string, string>;
beforeEach(() => {
  store = installMemoryStorage();
});

describe("session keys", () => {
  test("formats", () => {
    expect(practiceSessionKey("recall", "All words", "learning")).toBe('["recall","All words","learning"]');
    expect(orderSessionKey("learn", "Food", "new", 0)).toBe('["learn","Food"]');
    expect(orderSessionKey("refresh", "Food", "known", 2)).toBe('["refresh","Food",2]');
    expect(orderSessionKey("smart", "Food", "priority", 0)).toBe('["practice","smart","Food","priority"]');
    expect(scoreSessionKey("smart", "Food", "priority", 0)).toBe(orderSessionKey("smart", "Food", "priority", 0));
  });

  test("hashes are stable (saved orders depend on them)", () => {
    expect(hash("goethe-noun-bank")).toMatchInlineSnapshot(`2538010205`);
    expect(seededHash("seed-1", "goethe-noun-bank")).toMatchInlineSnapshot(`10253951`);
  });

  test("order seeds are saved per list and renewed with a restart count", () => {
    const first = orderSeedFor("k");
    expect(orderSeedFor("k")).toBe(first);
    expect(JSON.parse(store.get("wortly-order-seeds-v1")!)).toEqual({ k: first });
    expect(orderSeedFor("k", true)).not.toBe(first);
    const renewed = renewOrderSeed("k", 3);
    expect(seedCount(renewed)).toBe(3);
  });
});

test("Refresh known goes on from its last round when the saved session is gone", () => {
  const store = { getItem: () => JSON.stringify({ '["refresh","Food",0]': "a", '["refresh","Food",12]': "b", '["refresh","All words",30]': "c", '["practice","smart","Food","learning"]': "d" }), setItem: () => {}, removeItem: () => {} };
  expect(lastRefreshRound("Food", store)).toBe(12);
  expect(lastRefreshRound("Travel", store)).toBe(0);
});
