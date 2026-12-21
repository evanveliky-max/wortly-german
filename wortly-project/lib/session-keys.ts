// Keys of saved sessions and the per-list order seeds (moved from app/page.tsx). Key formats are stored: never change them.
import { Mode, Status } from "@/app/types";
import { restoreOrderSeeds } from "@/lib/storage";
import { withSeedCount } from "@/lib/session-order";

export const hash = (s: string) =>
  [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export const seededHash = (seed: string, value: string) => {
  let mixed = hash(seed) ^ hash(value);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
};
export const practiceSessionKey = (
  mode: Exclude<Mode, "learn" | "refresh">,
  topic: string,
  focus: Status | "priority",
) => JSON.stringify([mode, topic, focus]);
export const orderSessionKey = (
  mode: Mode,
  topic: string,
  focus: Status | "priority",
  refreshRound: number,
) =>
  mode === "learn"
    ? JSON.stringify(["learn", topic])
    : mode === "refresh"
      ? JSON.stringify(["refresh", topic, refreshRound])
      : JSON.stringify(["practice", mode, topic, focus]);
export const scoreSessionKey = (
  mode: Mode,
  topic: string,
  focus: Status | "priority",
  refreshRound: number,
) => orderSessionKey(mode, topic, focus, refreshRound);
export const createOrderSeed = () => {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const values = crypto.getRandomValues(new Uint32Array(2));
    return `${values[0].toString(36)}-${values[1].toString(36)}`;
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
};
export function renewOrderSeed(key: string, count: number) {
  const seeds = restoreOrderSeeds();
  seeds[key] = withSeedCount(createOrderSeed(), count);
  localStorage.setItem("wortly-order-seeds-v1", JSON.stringify(seeds));
  return seeds[key];
}
export function orderSeedFor(key: string, replace = false) {
  const seeds = restoreOrderSeeds();
  if (replace || !seeds[key]) {
    seeds[key] = createOrderSeed();
    localStorage.setItem("wortly-order-seeds-v1", JSON.stringify(seeds));
  }
  return seeds[key];
}
