// Moved unchanged from app/page.tsx.
import { STORAGE_KEYS } from "@/lib/storage-keys";
export function browserLocale(): "en" | "uk" {
  if (typeof window === "undefined") return "en";
  // An explicit choice in the language selector always outranks browser locale.
  const manual = window.localStorage.getItem(STORAGE_KEYS.localeUserSelected);
  if (manual === "en" || manual === "uk") return manual;
  const saved = window.localStorage.getItem(STORAGE_KEYS.locale);
  if (saved === "en" || saved === "uk") return saved;
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((language) => /^(uk|ru)(-|$)/i.test(language)) ? "uk" : "en";
}
