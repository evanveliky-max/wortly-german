// Ukrainian UI: translates English strings and the JSX tree it is given (moved from app/page.tsx).
// Trap: localizeNode cannot see what a child component renders, so every component that shows text localizes its own output.
import { createContext, isValidElement, cloneElement, useContext } from "react";
import { UI_UK } from "@/lib/i18n";
import { localizeTip } from "@/lib/localize-tips";

export const LocaleContext = createContext<"en" | "uk">("en");

type Render = (match: RegExpMatchArray, value: string) => string;
// Strings with a changing part (names, numbers), tried in this order after the exact UI_UK lookup; the first
// match wins. A new dynamic string is one line here.
const TEXT_PATTERNS: Array<[RegExp, Render]> = [
  [/^Copy list \(/, (_, v) => v.replace("Copy list (", "Копіювати список (")],
  [/^(.+) moved from Known to practice$/, m => `${m[1]} переміщено зі статусу «Вивчене» до практики`],
  [/^(\d+) words moved to Known$/, m => `Переміщено до вивчених: ${m[1]}`],
  [/^(\d+) words moved to Needs practice$/, m => `Переміщено на повторення: ${m[1]}`],
  [/^Move all to practice \((\d+)\)$/, m => `Перемістити всі до практики (${m[1]})`],
  [/^Move (.+) to practice$/, m => `Перемістити до практики: ${m[1]}`],
  [/^Mistakes since the word became Known: at least (\d+)$/, m => `Помилок, відколи слово стало вивченим: щонайменше ${m[1]}`],
  [/^Move all to known \((\d+)\)$/, m => `Перемістити всі до вивчених (${m[1]})`],
  [/^Move (.+) to known$/, m => `Перемістити до вивчених: ${m[1]}`],
  [/^Every exercise answered correctly at least (\d+)×$/, m => `Кожну вправу виконано правильно щонайменше ${m[1]}×`],
  [/^Show all \((\d+)\)$/, m => `Показати всі (${m[1]})`],
  [/^(.+) moved to (New|Learning|Needs practice|Known)$/, m => {
    const status = { New: "Нових", Learning: "Тих, що вивчаються", "Needs practice": "Тих, що потребують повторення", Known: "Вивчених" }[m[2]];
    return `${m[1]} переміщено до категорії «${status}»`;
  }],
  [/^(\d+) words copied$/, m => `Скопійовано слів: ${m[1]}`],
  [/^Accuracy by session:/, (_, v) => v.replace("Accuracy by session:", "Точність за заняттями:")],
  [/^Sessions by day:/, (_, v) => v.replace("Sessions by day:", "Кількість занять за днями:")],
  [/^Check · up to (\d+) points$/, m => `Перевірити · до ${m[1]} балів`],
  [/^Pronounce /, (_, v) => v.replace("Pronounce ", "Вимовити ")],
  [/^Edit /, (_, v) => v.replace("Edit ", "Редагувати ")],
  [/^Change status for /, (_, v) => v.replace("Change status for ", "Змінити статус для ").replace(". Current status: ", ". Поточний статус: ")],
  [/^(\d+) words$/, m => `${m[1]} слів`],
  [/^Type the German (.+)\.$/, () => "Впишіть німецькою мовою."],
  [/^(\d+) studied$/, m => `Вивчено: ${m[1]}`],
  [/^(\d+) rounds? left$/, m => `Залишилось раундів: ${m[1]}`],
  [/^Round (\d+) of (\d+)$/, m => `Раунд ${m[1]} з ${m[2]}`],
  [/^Round (\d+) done$/, m => `Раунд ${m[1]} завершено`],
  [/^(\d+) added to learning$/, m => `Додано до вивчення: ${m[1]}`],
  [/^(\d+) skipped$/, m => `Пропущено: ${m[1]}`],
  [/^Showing (\d+) of (\d+)$/, m => `Показано ${m[1]} із ${m[2]}`],
  [/^(.+) stats$/, m => `Статистика: ${m[1]}`],
  [/^(\d+) (session|sessions)$/, m => `${m[1]} ${m[2] === "session" ? "заняття" : "занять"}`],
  [/^Last (\d+) answered (session|sessions), oldest to newest$/, m => `Останні ${m[1]} завершених занять, від найстарішого до найновішого`],
];
// Text nodes only (not attributes), tried after localizeText found nothing; the first match wins.
const NODE_PATTERNS: Array<[RegExp, Render]> = [
  [/ · /, (_, v) => v.split(" · ").map((part) => UI_UK[part] ?? localizeTip(part) ?? part).join(" · ")],
];
export function localizeText(value: string, locale: "en" | "uk" = "uk"): string {
  if (locale !== "uk") return value;
  const trimmed = value.trim();
  if (trimmed !== value) {
    const translated = localizeText(trimmed, locale);
    return translated === trimmed ? value : value.slice(0, value.indexOf(trimmed)) + translated + value.slice(value.indexOf(trimmed) + trimmed.length);
  }
  const exact = UI_UK[value];
  if (exact) return exact;
  for (const [pattern, render] of TEXT_PATTERNS) {
    const match = value.match(pattern);
    if (match) return render(match, value);
  }
  return value;
}
export function localizeNode(node: React.ReactNode, locale: "en" | "uk"): React.ReactNode {
  if (locale !== "uk") return node;
  if (typeof node === "string") {
    const exact = localizeText(node);
    if (exact !== node) return exact;
    const tip = localizeTip(node);
    if (tip) return tip;
    for (const [pattern, render] of NODE_PATTERNS) {
      const match = node.match(pattern);
      if (match) return render(match, node);
    }
    return node;
  }
  if (Array.isArray(node)) return node.map((child) => localizeNode(child, locale));
  if (!isValidElement(node)) return node;
  const props = node.props as Record<string, unknown>;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (["placeholder", "aria-label", "title", "label"].includes(key) && typeof value === "string") next[key] = localizeText(value);
    else if (key === "children") next[key] = localizeNode(value as React.ReactNode, locale);
    else next[key] = value;
  }
  return cloneElement(node as React.ReactElement, next);
}
/** The translator for the current locale: `const localize = useLocalized(); return localize(<jsx />);`. Every
 * component that shows text uses it (or `localizeNode` with the locale it also needs for something else). */
export function useLocalized(): (node: React.ReactNode) => React.ReactNode {
  const locale = useContext(LocaleContext);
  return (node) => localizeNode(node, locale);
}
