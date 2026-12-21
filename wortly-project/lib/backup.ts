// Backup format. Moved unchanged from app/page.tsx.
import { isPictureKey } from "@/lib/picture";
export const DATA_KEYS = [
  "wortly-progress-v4",
  "wortly-progress-v4-backup",
  "wortly-custom-v3",
  "wortly-custom-v3-backup",
  "wortly-word-edits-v1",
  "wortly-word-edits-v1-backup",
  "wortly-tips-v2",
  "wortly-hints-v1",
  "wortly-view-v1",
  "wortly-refresh-sessions-v1",
  "wortly-sort-sessions-v1",
  "wortly-sort-queues-v1",
  "wortly-practice-sessions-v1",
  "wortly-practice-queues-v1",
  "wortly-order-seeds-v1",
  "wortly-session-scores-v1",
  "wortly-session-history-v1",
  "wortly-session-history-v1-backup",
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
export function createBackupPayload(): BackupPayload {
  const data: BackupPayload["data"] = {};
  DATA_KEYS.forEach((key) => {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  });
  // Own photos (one key per word).
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (isPictureKey(key)) {
      const value = localStorage.getItem(key);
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
