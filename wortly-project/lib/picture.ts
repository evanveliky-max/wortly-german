// Own photos on words (see IMAGES_PLAN.md). Each photo is stored under its own localStorage key,
// `wortly-img-v1-<wordId>`, as a small data URL: one key per photo keeps every value far below the
// 240 000 character limit of the Claude sync in persist.ts.
import { STORAGE_KEYS } from "@/lib/storage-keys";
export const PICTURE_PREFIX = STORAGE_KEYS.picturePrefix;
// Longest side of a stored photo, in pixels.
export const PICTURE_MAX_PX = 256;
// Files larger than this are refused before they are read.
export const PICTURE_MAX_FILE_BYTES = 15 * 1024 * 1024;

export const pictureKey = (wordId: string) => PICTURE_PREFIX + wordId;
export const isPictureKey = (key: string | null): key is `wortly-img-v1-${string}` =>
  !!key && key.startsWith(PICTURE_PREFIX) && key.length > PICTURE_PREFIX.length;

type StorageLike = Pick<Storage, "length" | "key" | "getItem">;

// A stored value is only used if it is a raster image data URL (never SVG: it is drawn with <img>,
// but only photos are allowed, see decision D6).
export const isPictureValue = (value: unknown): value is string =>
  typeof value === "string" && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(value);

export function readPictures(storage: StorageLike): Record<string, string> {
  const pictures: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!isPictureKey(key)) continue;
    const value = storage.getItem(key);
    if (isPictureValue(value)) pictures[key.slice(PICTURE_PREFIX.length)] = value;
  }
  return pictures;
}

export type PictureFileProblem = "type" | "size" | null;
// Photos only: any raster image type the browser can decode. SVG is refused.
export function pictureFileProblem(file: { type: string; size: number; name?: string }): PictureFileProblem {
  const type = file.type.toLowerCase();
  const name = (file.name || "").toLowerCase();
  if (type.includes("svg") || name.endsWith(".svg")) return "type";
  if (type && !type.startsWith("image/")) return "type";
  if (!type && !/\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/.test(name)) return "type";
  if (file.size > PICTURE_MAX_FILE_BYTES) return "size";
  return null;
}

export function fitSize(width: number, height: number, max = PICTURE_MAX_PX) {
  const scale = Math.min(1, max / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

// Browser only: decode the photo, scale it down and encode it as WebP (JPEG where the browser cannot
// write WebP, as on older iPhones). Throws if the file cannot be decoded.
export async function photoToDataUrl(file: Blob): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const { width, height } = fitSize(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas");
    // White under transparent parts, so a PNG with transparency still looks right as JPEG.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const webp = canvas.toDataURL("image/webp", 0.82);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
