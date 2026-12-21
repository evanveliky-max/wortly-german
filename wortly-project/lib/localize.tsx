// Ukrainian UI: translates English strings and the JSX tree it is given (moved from app/page.tsx).
// Trap: localizeNode cannot see what a child component renders, so every component that shows text localizes its own output.
import { createContext, isValidElement, cloneElement } from "react";
import { UI_UK } from "@/lib/i18n";

export const LocaleContext = createContext<"en" | "uk">("en");
export function localizeText(value: string, locale: "en" | "uk" = "uk"): string {
  if (locale !== "uk") return value;
  const trimmed = value.trim();
  if (trimmed !== value) {
    const translated = localizeText(trimmed, locale);
    return translated === trimmed ? value : value.slice(0, value.indexOf(trimmed)) + translated + value.slice(value.indexOf(trimmed) + trimmed.length);
  }
  const exact = UI_UK[value];
  if (exact) return exact;
  if (value.startsWith("Copy list (")) return value.replace("Copy list (", "Копіювати список (");
  const movedFromKnown = value.match(/^(.+) moved from Known to practice$/);
  if (movedFromKnown) return `${movedFromKnown[1]} переміщено зі статусу «Вивчене» до практики`;
  const movedTo = value.match(/^(.+) moved to (New|Learning|Needs practice|Known)$/);
  if (movedTo) {
    const status = { New: "Нових", Learning: "Тих, що вивчаються", "Needs practice": "Тих, що потребують повторення", Known: "Вивчених" }[movedTo[2]];
    return `${movedTo[1]} переміщено до категорії «${status}»`;
  }
  const copied = value.match(/^(\d+) words copied$/);
  if (copied) return `Скопійовано слів: ${copied[1]}`;
  if (value.startsWith("Accuracy by session:")) return value.replace("Accuracy by session:", "Точність за заняттями:");
  if (value.startsWith("Sessions by day:")) return value.replace("Sessions by day:", "Кількість занять за днями:");
  const pointsPrompt = value.match(/^Check · up to (\d+) points$/);
  if (pointsPrompt) return `Перевірити · до ${pointsPrompt[1]} балів`;
  if (value.startsWith("Pronounce ")) return value.replace("Pronounce ", "Вимовити ");
  if (value.startsWith("Edit ")) return value.replace("Edit ", "Редагувати ");
  if (value.startsWith("Change status for "))
    return value.replace("Change status for ", "Змінити статус для ").replace(". Current status: ", ". Поточний статус: ");
  const countPatterns: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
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
  for (const [pattern, render] of countPatterns) { const match = value.match(pattern); if (match) return render(match); }
  return value;
}
export function localizeNode(node: React.ReactNode, locale: "en" | "uk"): React.ReactNode {
  if (locale !== "uk") return node;
  if (typeof node === "string") {
    const exact = localizeText(node);
    if (exact !== node) return exact;
    if (node.includes(" · "))
      return node.split(" · ").map((part) => UI_UK[part] ?? part).join(" · ");
    const separableTip = node.match(/^Separable verb: (.+)- moves to the end of a main clause\.$/);
    if (separableTip)
      return `Відокремлюване дієслово: префікс «${separableTip[1]}» переходить у кінець головного речення.`;
    if (node.startsWith("Plural tip:"))
      return node.replace("Plural tip:", "Підказка щодо множини:").replace("female nouns ending in -in form the plural with -innen.", "іменники жіночого роду із закінченням -in утворюють множину із закінченням -innen.");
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
