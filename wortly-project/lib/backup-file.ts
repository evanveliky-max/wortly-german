// Backup file: download it, or restore from a chosen file (Settings menu). Moved verbatim from app/page.tsx.
import type { ChangeEvent } from "react";
import { toast } from "sonner";
import { DATA_KEYS, isBackupPayload, createBackupPayload } from "@/lib/backup";
import { isPictureKey, isPictureValue } from "@/lib/picture";
import { localizeText } from "@/lib/localize";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export async function downloadBackup(locale: "en" | "uk") {
  const filename = `wortly-backup-${new Date().toISOString().slice(0, 10)}.json`;
  try {
    const dl = await (window as any).claude?.use?.("downloads");
    if (dl) {
      await dl.save({ filename, data: JSON.stringify(createBackupPayload(), null, 2) });
      toast.success(localizeText("Backup downloaded", locale));
      return;
    }
  } catch {}
  const blob = new Blob([JSON.stringify(createBackupPayload(), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `wortly-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  toast.success(localizeText("Backup downloaded", locale));
}

export async function importBackup(event: ChangeEvent<HTMLInputElement>, locale: "en" | "uk") {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    const parsed: unknown = JSON.parse(await file.text());
    if (!isBackupPayload(parsed)) throw new Error("Invalid backup");
    // Photos are left out of the safety copy (too big for it); restore below never deletes a photo.
    const safety = createBackupPayload();
    for (const key of Object.keys(safety.data)) if (isPictureKey(key)) delete safety.data[key];
    localStorage.setItem(STORAGE_KEYS.preImportBackup, JSON.stringify(safety));
    DATA_KEYS.forEach((key) => {
      const value = parsed.data[key];
      if (typeof value === "string") localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    });
    // Photos in the backup are added (or replace the same word's photo); others stay.
    for (const [key, value] of Object.entries(parsed.data)) {
      if (isPictureKey(key) && isPictureValue(value)) localStorage.setItem(key, value);
    }
    toast.success(localizeText("Backup restored. Reloading…", locale));
    // Make sure the restored data reaches the cloud copy before reloading,
    // otherwise the old cloud copy would be loaded back over it.
    try { await (window as any).__wortlyFlush?.(); } catch {}
    window.setTimeout(() => window.location.reload(), 350);
  } catch {
    toast.error(localizeText("That file is not a valid Wortly backup", locale));
  }
}
