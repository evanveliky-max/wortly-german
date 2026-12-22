// Desktop gate (owner, 2026-12-19): on the public GitHub Pages site, computers get a "made for phones"
// screen with a QR code instead of the app. Phones and tablets, the Claude artifact and local runs are
// never gated. Escape hatch: open the site with ?desktop=1 (remembered in this browser; ?desktop=0 undoes it).
import { STORAGE_KEYS } from "@/lib/storage-keys";
export const DESKTOP_OK_KEY = STORAGE_KEYS.desktopOk;

export type GateEnv = {
  hostname: string;
  search: string;
  userAgent: string;
  maxTouchPoints: number;
  coarsePointer: boolean;
  inClaude: boolean;
  desktopOk: boolean;
};

// Only the public site is gated (decision: GitHub Pages only).
export const isGatedHost = (hostname: string) => hostname.toLowerCase().endsWith(".github.io");

// A phone or tablet: a touch-first pointer, any touch points (iPad in desktop mode reports a Mac user agent
// but has touch points) or a mobile user agent. A touch-screen laptop also counts as "not desktop": better to
// let a few laptops in than to lock out a phone.
export const isPhoneOrTablet = (env: Pick<GateEnv, "userAgent" | "maxTouchPoints" | "coarsePointer">) =>
  env.coarsePointer ||
  env.maxTouchPoints > 0 ||
  /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(env.userAgent);

export function desktopParam(search: string): "on" | "off" | null {
  const value = new URLSearchParams(search).get("desktop");
  if (value === "1") return "on";
  if (value === "0") return "off";
  return null;
}

export function shouldGate(env: GateEnv): boolean {
  if (env.inClaude || !isGatedHost(env.hostname)) return false;
  const param = desktopParam(env.search);
  if (param === "on") return false;
  if (param === null && env.desktopOk) return false;
  return !isPhoneOrTablet(env);
}
