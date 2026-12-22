// SMOOTH_PLAN.md, section 2: CSS animates only transform and opacity (plus quick colour changes) and nothing loops.
// KNOWN holds what broke the rule when the test was written. It may only shrink: remove an entry when it is fixed, never add one.
import { expect, test } from "vitest";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";

const DIR = join(__dirname, "../../app/styles");
const CHEAP = /^(transform|opacity|scale|rotate|translate|color|background-color|border-color|outline-color|none)$/;
const KNOWN: string[] = [
  "01-base-theme.css: transition all",
  "01-base-theme.css: transition width",
  "02-base-quiz.css: transition border",
  "02-base-quiz.css: transition box-shadow",
  "03-memory-modes.css: transition all",
  "10-session-window.css: transition box-shadow",
  "12-v7-v9-session.css: transition left",
  "12-v7-v9-session.css: @keyframes fizzle filter",
  "12-v7-v9-session.css: infinite pxf4",
  "12-v7-v9-session.css: infinite flame-sway",
  "12-v7-v9-session.css: infinite char-win", // overridden to 3 jumps in 15-v20-mascot.css
  "12-v7-v9-session.css: infinite infinite", // confetti
  "13-v10-v16-session.css: transition box-shadow",
  "14-v17-v19-sort-deck.css: transition box-shadow",
  // The mascot runs only while a 0.9 s timer keeps its .run class; these may stay.
  "15-v20-mascot.css: infinite char-run-bounce",
  "15-v20-mascot.css: infinite char-leg-a",
  "15-v20-mascot.css: infinite char-leg-b",
  // The guided tour's spotlight, left out on purpose (SMOOTH_PLAN.md, section 7).
  "16-v21-tutorial.css: transition top",
  "16-v21-tutorial.css: transition left",
  "16-v21-tutorial.css: transition width",
  "16-v21-tutorial.css: transition height",
];

/** Every rule break in one stylesheet, as "what". */
function breaks(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const found: string[] = [];
  for (const [, value] of text.matchAll(/[;{\s]transition:([^;}]+)/g)) {
    const properties = value
      .replace(/\([^)]*\)|!important/g, "")
      .split(",")
      .map((part) => part.trim().split(/\s+/)[0])
      .map((name) => (/^[\d.]/.test(name) ? "all" : name));
    for (const name of properties) if (!CHEAP.test(name)) found.push(`transition ${name}`);
  }
  for (const [, name, body] of text.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g))
    for (const [, property] of body.matchAll(/[{;]\s*([\w-]+)\s*:/g))
      if (!CHEAP.test(property)) found.push(`@keyframes ${name} ${property}`);
  for (const [, value] of text.matchAll(/animation(?:-iteration-count)?:([^;}]*\binfinite\b[^;}]*)/g))
    found.push(`infinite ${value.trim().split(/\s+/)[0]}`);
  return [...new Set(found)];
}

test("CSS animates only transform, opacity and colours, and nothing loops", () => {
  const found = readdirSync(DIR)
    .sort()
    .flatMap((file) => breaks(readFileSync(join(DIR, file), "utf8")).map((what) => `${file}: ${what}`));
  expect(found).toEqual(KNOWN);
});

test("the check sees each kind of break (control)", () => {
  expect(breaks("a{transition:.2s} b{transition:left .7s cubic-bezier(.3,.9,.3,1),opacity 1s}")).toEqual(["transition all", "transition left"]);
  expect(breaks("@keyframes x{from{opacity:0}to{height:4px}} i{animation:x 1s infinite}")).toEqual(["@keyframes x height", "infinite x"]);
});
