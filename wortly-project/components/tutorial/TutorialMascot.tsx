/// <reference types="vite/client" />
import * as React from "react";
import { Char } from "@/components/pixel-fx";
import type { MascotPose } from "@/lib/tutorial";

// Pose SVGs dropped into ./poses/<pose>.svg are picked up automatically (Vite inlines them into the single-file build).
// Drawn with <img>, so nothing inside an SVG can run. A missing pose falls back to the pixel sausage (Char, front view).
const files = import.meta.glob("./poses/*.svg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const POSES: Partial<Record<MascotPose, string>> = {};
for (const [path, url] of Object.entries(files)) {
  const id = path.slice("./poses/".length, -".svg".length) as MascotPose;
  POSES[id] = url;
}

// When a pose is missing, try a close one before the fallback sprite.
const SUBSTITUTES: Partial<Record<MascotPose, MascotPose[]>> = {
  "point-up": ["point", "talk"],
  "point-down": ["point", "talk"],
  point: ["talk"],
  card: ["talk"],
  think: ["talk"],
  read: ["talk"],
  "thumbs-up": ["celebrate", "talk"],
  celebrate: ["wave", "talk"],
  wave: ["talk"],
  crouch: [],
};

export function resolvePose(pose: MascotPose): string | undefined {
  if (POSES[pose]) return POSES[pose];
  for (const alt of SUBSTITUTES[pose] ?? []) if (POSES[alt]) return POSES[alt];
  return undefined;
}

/** Wursti in one pose. `size` is the rendered height in px. `flip` mirrors it (poses are drawn facing right). */
export function TutorialMascot({ pose, size = 72, flip = false }: { pose: MascotPose; size?: number; flip?: boolean }) {
  const url = resolvePose(pose);
  return (
    <span
      className={`tut-mascot${flip ? " flip" : ""}`}
      data-pose={pose}
      style={{ height: size, width: size }}
      aria-hidden="true"
    >
      {url ? (
        <img src={url} alt="" draggable={false} />
      ) : (
        <Char pose="idle" px={Math.max(2, Math.round(size / 18))} />
      )}
    </span>
  );
}
