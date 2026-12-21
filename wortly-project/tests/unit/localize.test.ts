// Characterisation tests for lib/localize.tsx (Ukrainian UI).
import { describe, expect, test } from "vitest";
import { createElement, isValidElement, type ReactElement } from "react";
import { localizeNode, localizeText } from "@/lib/localize";

describe("localizeText", () => {
  test("English is unchanged", () => {
    expect(localizeText("Practice", "en")).toBe("Practice");
  });
  test("exact strings, keeping outer spaces", () => {
    expect(localizeText("Practice")).toBe("Практика");
    expect(localizeText(" Practice ")).toBe(" Практика ");
  });
  test("patterns with numbers", () => {
    expect(localizeText("12 words")).toBe("12 слів");
    expect(localizeText("Round 2 of 5")).toBe("Раунд 2 з 5");
    expect(localizeText("1 round left")).toBe("Залишилось раундів: 1");
    expect(localizeText("Hund moved to Known")).toBe("Hund переміщено до категорії «Вивчених»");
  });
  test("unknown text is unchanged", () => {
    expect(localizeText("Hund")).toBe("Hund");
  });
});

describe("localizeNode", () => {
  test("translates children and text props of the tree it is given", () => {
    const el = localizeNode(createElement("button", { title: "Practice", "aria-label": "Practice" }, "Practice"), "uk");
    expect(isValidElement(el)).toBe(true);
    const props = (el as ReactElement<Record<string, unknown>>).props;
    expect(props.children).toBe("Практика");
    expect(props.title).toBe("Практика");
    expect(props["aria-label"]).toBe("Практика");
  });
  test("does not look inside a child component (trap in AGENTS.md)", () => {
    const Child = () => createElement("span", null, "Practice");
    const el = localizeNode(createElement("div", null, createElement(Child)), "uk") as ReactElement<{ children: ReactElement }>;
    expect(el.props.children.type).toBe(Child);
  });
});

describe("useLocalized", () => {
  test("translates a component's own output in the locale from LocaleContext", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { LocaleContext, useLocalized } = await import("@/lib/localize");
    const Own = () => {
      const localize = useLocalized();
      return localize(createElement("button", { title: "Practice" }, "Done")) as ReactElement;
    };
    const render = (locale: "en" | "uk") =>
      renderToStaticMarkup(createElement(LocaleContext.Provider, { value: locale }, createElement(Own)));
    expect(render("uk")).toBe('<button title="Практика">Готово</button>');
    expect(render("en")).toBe('<button title="Practice">Done</button>');
  });
});
