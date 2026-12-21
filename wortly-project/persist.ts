// Mirrors Wortly's localStorage keys into the viewer's private db subtree, so progress
// survives even when the browser wipes this page's local storage.
/* eslint-disable @typescript-eslint/no-explicit-any */
const PREFIX = "wortly-";
const isSynced = (k: string | null): k is string =>
  !!k && k.startsWith(PREFIX) && !k.endsWith("-backup");

const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T | "timeout"> =>
  Promise.race([p, new Promise<"timeout">((r) => setTimeout(() => r("timeout"), ms))]);

export async function initPersistence(): Promise<void> {
  const claude = (window as any).claude;
  if (!claude?.use) return;
  try {
    const got = await withTimeout(
      Promise.all([claude.use("db"), claude.use("user")]),
      15000,
    );
    if (got === "timeout") return;
    const [db, user] = got as [any, any];
    if (!db || !user) return;
    const uid = await user.id();
    if (!uid) return;
    const col = db.collection("data/users/" + uid);

    const snap = await withTimeout<any>(col.get(), 15000);
    if (snap === "timeout") return;

    // Database wins: copy stored values into localStorage before the app reads it.
    const remote = new Map<string, string>();
    for (const d of snap.docs) {
      const v = d.data()?.v;
      if (typeof v === "string" && isSynced(d.id)) remote.set(d.id, v);
    }
    for (const [k, v] of remote) {
      try { localStorage.setItem(k, v); } catch {}
    }

    // Only now is it safe to write back: the app starts from what the db holds.
    const dirty = new Set<string>();
    let timer: number | undefined;
    let running: Promise<void> | null = null;

    const drain = async () => {
      while (dirty.size) {
        const k = dirty.values().next().value as string;
        dirty.delete(k);
        const v = localStorage.getItem(k);
        try {
          if (v === null) await col.doc(k).delete();
          else if (v.length < 240000) await col.doc(k).set({ v, t: Date.now() });
        } catch (e) {
          console.warn("Wortly sync failed for", k, e);
        }
      }
    };
    // Resolves once everything queued so far has been written (used before a reload).
    const flush = async (): Promise<void> => {
      window.clearTimeout(timer);
      while (running || dirty.size) {
        if (running) await running;
        else {
          running = drain().finally(() => { running = null; });
          await running;
        }
      }
    };
    (window as any).__wortlyFlush = flush;
    const schedule = (k: string) => {
      if (!isSynced(k)) return;
      dirty.add(k);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { void flush(); }, 700);
    };

    const proto = Storage.prototype;
    const origSet = proto.setItem;
    const origRemove = proto.removeItem;
    proto.setItem = function (k: string, v: string) {
      origSet.call(this, k, v);
      if (this === window.localStorage) schedule(k);
    };
    proto.removeItem = function (k: string) {
      origRemove.call(this, k);
      if (this === window.localStorage) schedule(k);
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") void flush();
    });

    // Anything this browser has that the db lacks (first run after enabling sync): push it up.
    if (!snap.metadata?.fromCache) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (isSynced(k) && !remote.has(k)) dirty.add(k);
      }
      if (dirty.size) timer = window.setTimeout(() => { void flush(); }, 700);
    }
  } catch (e) {
    console.warn("Wortly sync unavailable", e);
  }
}
