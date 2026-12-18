import { describe, expect, it } from "vitest";
import {
  PERCH_CENTER_COL,
  PERCH_SEAT_ROW,
  PERCH_SIZE,
  bodyProbes,
  boxFor,
  jumpArc,
  onScreen,
  seatVisible,
  seatX,
  sidesFor,
  type Box,
} from "@/lib/perch";

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
});

describe("seat position", () => {
  it("puts the seat line on the element's top edge", () => {
    const b = boxFor({ x: 100, y: 300 });
    expect(b.y + PERCH_SEAT_ROW).toBe(300);
    expect(b.x + PERCH_CENTER_COL).toBe(100);
  });

  it("sits near the right end, the middle or the left end", () => {
    const r = box(20, 100, 300, 60);
    expect(seatX(r, "right", 1000)).toBe(320 - 21);
    expect(seatX(r, "left", 1000)).toBe(20 + 21);
    expect(seatX(r, "middle", 1000)).toBe(170);
  });

  it("uses the middle of narrow elements, and only one side", () => {
    const r = box(50, 100, 40, 40);
    expect(sidesFor(r)).toEqual(["middle"]);
    expect(seatX(r, "right", 1000)).toBe(70);
    expect(sidesFor(box(0, 0, 200, 40))).toEqual(["right", "middle", "left"]);
  });

  it("keeps the whole 48 px box inside the viewport", () => {
    const vw = 393;
    const right = seatX(box(300, 100, 93, 40), "right", vw);
    expect(right - PERCH_CENTER_COL + PERCH_SIZE).toBeLessThanOrEqual(vw);
    const left = seatX(box(0, 100, 60, 40), "left", vw);
    expect(left - PERCH_CENTER_COL).toBeGreaterThanOrEqual(0);
  });

  it("can give the true seat, outside the viewport, for the visibility check", () => {
    expect(seatX(box(-200, 100, 100, 40), "middle", 393, false)).toBe(-150);
  });
});

describe("body probes", () => {
  it("are all above the edge and around the seat", () => {
    const probes = bodyProbes({ x: 100, y: 200 });
    expect(probes.length).toBe(13);
    for (const p of probes) {
      expect(p.y).toBeLessThan(200);
      expect(p.y).toBeGreaterThan(200 - PERCH_SEAT_ROW);
      expect(Math.abs(p.x - 100)).toBeLessThanOrEqual(13);
    }
  });
});

describe("jump arc", () => {
  it("starts at the old spot and ends at the new one", () => {
    const { points } = jumpArc({ x: 10, y: 400 }, { x: 200, y: 100 });
    expect(points[0]).toEqual({ x: -190, y: 300 });
    expect(points[points.length - 1]).toEqual({ x: 0, y: 0 });
  });

  it("goes up in the middle", () => {
    const { points, height } = jumpArc({ x: 0, y: 0 }, { x: 100, y: 0 });
    expect(points[5].y).toBe(-height);
    expect(height).toBeGreaterThan(0);
  });

  it("is short and bounded", () => {
    const near = jumpArc({ x: 0, y: 0 }, { x: 10, y: 0 });
    const far = jumpArc({ x: 0, y: 0 }, { x: 2000, y: 2000 });
    expect(near.duration).toBeGreaterThanOrEqual(320);
    expect(far.duration).toBeLessThanOrEqual(420);
    expect(far.height).toBeLessThanOrEqual(60);
  });
});

describe("visibility", () => {
  const vp = { width: 400, height: 700 };
  it("hides the seat outside a scrolling strip", () => {
    const strip = box(0, 100, 300, 80);
    expect(seatVisible({ x: 150, y: 110 }, [strip], vp)).toBe(true);
    expect(seatVisible({ x: 350, y: 110 }, [strip], vp)).toBe(false);
    expect(seatVisible({ x: 450, y: 110 }, [], vp)).toBe(false);
  });

  it("knows when a box is on screen", () => {
    expect(onScreen({ x: 10, y: 10 }, vp)).toBe(true);
    expect(onScreen({ x: 10, y: -100 }, vp)).toBe(false);
    expect(onScreen({ x: 10, y: 900 }, vp)).toBe(false);
  });
});
