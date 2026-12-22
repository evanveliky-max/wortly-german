// Backup format. Moved unchanged from app/page.tsx.
import { isPictureKey } from "@/lib/picture";
import { STORAGE_KEYS } from "@/lib/storage-keys";
export const DATA_KEYS = [
  STORAGE_KEYS.progress,
  STORAGE_KEYS.progressBackup,
  STORAGE_KEYS.custom,
  STORAGE_KEYS.customBackup,
  STORAGE_KEYS.wordEdits,
  STORAGE_KEYS.wordEditsBackup,
  STORAGE_KEYS.tips,
  STORAGE_KEYS.hints,
  STORAGE_KEYS.view,
  STORAGE_KEYS.refreshSessions,
  STORAGE_KEYS.sortSessions,
  STORAGE_KEYS.sortQueues,
  STORAGE_KEYS.practiceSessions,
  STORAGE_KEYS.practiceQueues,
  STORAGE_KEYS.orderSeeds,
  STORAGE_KEYS.sessionScores,
  STORAGE_KEYS.sessionHistory,
  STORAGE_KEYS.sessionHistoryBackup,
] as const;
export type BackupPayload = {
  format: "wortly-backup";
  version: 1;
  exportedAt: string;
  // DATA_KEYS plus own photos, one `wortly-img-v1-<wordId>` key each (lib/picture.ts).
  data: Partial<Record<(typeof DATA_KEYS)[number] | `wortly-img-v1-${string}`, string>>;
};
export function isBackupPayload(value: unknown): value is BackupPayload {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<BackupPayload>;
  return candidate.format === "wortly-backup" && candidate.version === 1 &&
    !!candidate.data && typeof candidate.data === "object";
}
export function createBackupPayload(store: Pick<Storage, "getItem" | "key" | "length"> = localStorage): BackupPayload {
  const data: BackupPayload["data"] = {};
  DATA_KEYS.forEach((key) => {
    const value = store.getItem(key);
    if (value !== null) data[key] = value;
  });
  // Own photos (one key per word).
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (isPictureKey(key)) {
      const value = store.getItem(key);
      if (value !== null) data[key] = value;
    }
  }
  return {
    format: "wortly-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}
