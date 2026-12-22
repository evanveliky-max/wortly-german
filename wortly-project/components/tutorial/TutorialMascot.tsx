/// <reference types="vite/client" />
import * as React from "react";
import { Char } from "@/components/pixel-fx";
import type { MascotPose } from "@/lib/tutorial";

// Pose SVGs dropped into ./poses/<pose>.svg are picked up automatically (Vite inlines them into the single-file build).
// Drawn with <img>, so nothing inside an SVG can run. A missing pose falls back to the pixel sausage (Char, front view).
const files = import.meta.glob("./poses/*.svg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const POSES: Partial<Record<MascotPose, string>> = {};
// Optional second frame <pose>-2.svg: the two frames swap a few times when the pose appears (wave, celebrate).
const FRAME2: Partial<Record<MascotPose, string>> = {};
for (const [path, url] of Object.entries(files)) {
  const id = path.slice("./poses/".length, -".svg".length);
  if (id.endsWith("-2")) FRAME2[id.slice(0, -2) as MascotPose] = url;
  else POSES[id as MascotPose] = url;
}

/** Every pose image (both frames), the perch poses first, for hooks/use-preload-poses.ts. */
export const poseUrls = (): string[] => {
  const perch = (path: string) => (/\/(crouch|jump|sit)/.test(path) ? 0 : 1);
  return Object.keys(files).sort((a, b) => perch(a) - perch(b)).map((path) => files[path]);
};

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
  jump: ["celebrate"],
  sit: [],
  "sit-look": ["sit"],
};

export function resolvePose(pose: MascotPose): { url: string; frame2?: string } | undefined {
  if (POSES[pose]) return { url: POSES[pose]!, frame2: FRAME2[pose] };
  for (const alt of SUBSTITUTES[pose] ?? []) if (POSES[alt]) return { url: POSES[alt]!, frame2: FRAME2[alt] };
  return undefined;
}

/** Wursti in one pose. `size` is the rendered height in px. `flip` mirrors it (poses are drawn facing right). */
export function TutorialMascot({ pose, size = 72, flip = false }: { pose: MascotPose; size?: number; flip?: boolean }) {
  const found = resolvePose(pose);
  return (
    <span
      className={`tut-mascot${flip ? " flip" : ""}${found?.frame2 ? " has-f2" : ""}`}
      data-pose={pose}
      style={{ height: size, width: size, "--dir": flip ? -1 : 1 } as React.CSSProperties}
      aria-hidden="true"
    >
      {found ? (
        <>
          <img className="f1" src={found.url} alt="" decoding="sync" draggable={false} />
          {found.frame2 && <img className="f2" src={found.frame2} alt="" decoding="sync" draggable={false} />}
        </>
      ) : (
        <Char pose="idle" px={Math.max(2, Math.round(size / 18))} />
      )}
    </span>
  );
}
