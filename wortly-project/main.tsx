import { createRoot } from "react-dom/client";
import "./app/globals.css";
import Page from "./app/page";
import { initPersistence } from "./persist";
import { DesktopGate } from "./components/desktop-gate";
import { DESKTOP_OK_KEY, desktopParam, shouldGate } from "./lib/desktop-gate";
import { browserLocale } from "./lib/locale";
import { STORAGE_KEYS } from "./lib/storage-keys";

const root = document.getElementById("root")!;

// Desktop gate (lib/desktop-gate.ts): computers on the GitHub Pages site see a "made for phones" screen.
function desktopGated(): boolean {
  try {
    const param = desktopParam(location.search);
    if (param === "on") localStorage.setItem(DESKTOP_OK_KEY, "1");
    if (param === "off") localStorage.removeItem(DESKTOP_OK_KEY);
    return shouldGate({
      // Tests set __wortlyGateHost to try the gate away from github.io.
      hostname: (window as unknown as { __wortlyGateHost?: string }).__wortlyGateHost ?? location.hostname,
      search: location.search,
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      coarsePointer: window.matchMedia?.("(pointer: coarse)").matches ?? false,
      inClaude: !!(window as unknown as { claude?: unknown }).claude,
      desktopOk: localStorage.getItem(DESKTOP_OK_KEY) === "1",
    });
  } catch {
    return false;
  }
}

if (desktopGated()) {
  const locale = browserLocale();
  document.documentElement.lang = locale;
  createRoot(root).render(<DesktopGate url={location.origin + location.pathname} locale={locale} />);
} else {
  root.innerHTML =
    '<div style="font:14px system-ui,sans-serif;color:#6f7787;padding:40px;text-align:center">Loading your progress…</div>';

  initPersistence().finally(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.locale);
      if (saved) document.documentElement.lang = saved;
    } catch {}
    root.innerHTML = "";
    createRoot(root).render(<Page />);
  });
}
