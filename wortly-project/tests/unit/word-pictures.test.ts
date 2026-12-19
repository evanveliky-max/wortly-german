import { describe, expect, test } from "vitest";
import { WORD_EMOJI } from "@/app/word-emoji";
import { GOETHE_WORDS } from "@/app/word-data";
import {
  PICTURE_PREFIX,
  fitSize,
  isPictureKey,
  isPictureValue,
  pictureFileProblem,
  pictureKey,
  readPictures,
} from "@/lib/picture";

const ids = new Set(GOETHE_WORDS.map((w) => w.id));
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

describe("built-in emoji", () => {
  test("every emoji belongs to a real built-in word", () => {
    const unknown = Object.keys(WORD_EMOJI).filter((id) => !ids.has(id));
    expect(unknown).toEqual([]);
  });
  test("each value is exactly one emoji", () => {
    const bad = Object.entries(WORD_EMOJI).filter(([, emoji]) => {
      const graphemes = [...segmenter.segment(emoji)];
      return graphemes.length !== 1 || !/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(emoji);
    });
    expect(bad).toEqual([]);
  });
  test("most words have a picture (update the number on purpose)", () => {
    expect(Object.keys(WORD_EMOJI).length).toBe(571);
  });
});

describe("own photos", () => {
  test("keys", () => {
    expect(pictureKey("custom-1")).toBe("wortly-img-v1-custom-1");
    expect(isPictureKey("wortly-img-v1-custom-1")).toBe(true);
    expect(isPictureKey(PICTURE_PREFIX)).toBe(false);
    expect(isPictureKey("wortly-custom-v3")).toBe(false);
    expect(isPictureKey(null)).toBe(false);
  });
  test("only raster data URLs are accepted as stored values", () => {
    expect(isPictureValue("data:image/webp;base64,AAAA")).toBe(true);
    expect(isPictureValue("data:image/jpeg;base64,AAAA")).toBe(true);
    expect(isPictureValue("data:image/svg+xml;base64,AAAA")).toBe(false);
    expect(isPictureValue("javascript:alert(1)")).toBe(false);
    expect(isPictureValue("https://example.com/a.png")).toBe(false);
    expect(isPictureValue(42)).toBe(false);
  });
  test("file check: photos only, SVG and other files refused, size limit", () => {
    expect(pictureFileProblem({ type: "image/jpeg", size: 1000 })).toBeNull();
    expect(pictureFileProblem({ type: "image/heic", size: 1000 })).toBeNull();
    expect(pictureFileProblem({ type: "", size: 1000, name: "IMG_1.HEIC" })).toBeNull();
    expect(pictureFileProblem({ type: "image/svg+xml", size: 1000 })).toBe("type");
    expect(pictureFileProblem({ type: "", size: 1000, name: "icon.svg" })).toBe("type");
    expect(pictureFileProblem({ type: "application/pdf", size: 1000 })).toBe("type");
    expect(pictureFileProblem({ type: "image/png", size: 16 * 1024 * 1024 })).toBe("size");
  });
  test("fitSize keeps the aspect ratio and never enlarges", () => {
    expect(fitSize(4032, 3024)).toEqual({ width: 256, height: 192 });
    expect(fitSize(100, 50)).toEqual({ width: 100, height: 50 });
  });
  test("readPictures reads only valid photo keys", () => {
    const data: Record<string, string> = {
      "wortly-img-v1-a": "data:image/webp;base64,AAAA",
      "wortly-img-v1-b": "data:image/svg+xml;base64,AAAA",
      "wortly-custom-v3": "[]",
    };
    const keys = Object.keys(data);
    const storage = { length: keys.length, key: (i: number) => keys[i] ?? null, getItem: (k: string) => data[k] ?? null };
    expect(readPictures(storage)).toEqual({ a: "data:image/webp;base64,AAAA" });
  });
});
