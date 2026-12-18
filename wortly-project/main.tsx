import { createRoot } from "react-dom/client";
import "./app/globals.css";
import Page from "./app/page";
import { initPersistence } from "./persist";

const root = document.getElementById("root")!;
root.innerHTML =
  '<div style="font:14px system-ui,sans-serif;color:#6f7787;padding:40px;text-align:center">Loading your progress…</div>';

initPersistence().finally(() => {
  try {
    const saved = localStorage.getItem("wortly-locale");
    if (saved) document.documentElement.lang = saved;
  } catch {}
  root.innerHTML = "";
  createRoot(root).render(<Page />);
});
