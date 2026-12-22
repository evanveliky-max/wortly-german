import * as React from "react";

type Frame = string[];

function PixelArt({
  frames,
  palette,
  px,
  cycle = 0.6,
  className = "",
}: {
  frames: Frame[];
  palette: Record<string, string>;
  px: number;
  cycle?: number;
  className?: string;
}) {
  const w = frames[0][0].length;
  const h = frames[0].length;
  const n = frames.length;
  return (
    <svg
      className={`px n${n} ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      width={w * px}
      height={h * px}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {frames.map((frame, i) => (
        <g
          key={i}
          className="pf"
          style={{ "--i": i, "--n": n, "--cycle": `${cycle}s` } as React.CSSProperties}
        >
          {frame.flatMap((row, y) =>
            Array.from(row).map((c, x) =>
              palette[c] ? (
                <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[c]} />
              ) : null,
            ),
          )}
        </g>
      ))}
    </svg>
  );
}

const FIRE: Frame[] = [["....R.......", "....RR..R...", "...RRR..RR..", "...RROR.RR..", "..RRROORRRR.", "..RROOOORRR.", ".RROOYYOORR.", ".RROYYYYOORR", ".RROYYWYYORR", ".RROYWWWYORR", ".RROYWWWYORR", "..RROYWWYOR.", "..RROOYYOOR.", "...RRROORR.."], ["...R........", "...RR.......", "..RRR..R....", "..RROR.RR...", "..RROORRRR..", "..RROOOORRR.", ".RROOYYOORR.", ".RROYYYYOORR", ".RROYYWYYORR", ".RROYWWWYORR", ".RROYWWWYORR", "..RROYWWYOR.", "..RROOYYOOR.", "...RRROORR.."], [".......R....", "....R..RR...", "....RR.RR...", "...RROORRR..", "..RRROORRRR.", "..RROOOORRR.", ".RROOYYOORR.", ".RROYYYYOORR", ".RROYYWYYORR", ".RROYWWWYORR", ".RROYWWWYORR", "..RROYWWYOR.", "..RROOYYOOR.", "...RRROORR.."], [".....R......", "....RRR.....", "...RRRR.R...", "..RRROORR...", "..RRROORRRR.", "..RROOOORRR.", ".RROOYYOORR.", ".RROYYYYOORR", ".RROYYWYYORR", ".RROYWWWYORR", ".RROYWWWYORR", "..RROYWWYOR.", "..RROOYYOOR.", "...RRROORR.."]];
const FIRE_PALETTE = {"R": "#d62d20", "O": "#ff7a1a", "Y": "#ffc933", "W": "#fff2a8"};
// From 10 in a row the flame is blue (own colours: a colour filter would be worked out again on every frame).
const BLUE_FIRE_PALETTE = {"R": "#00799f", "O": "#03a8ff", "Y": "#95c7ff", "W": "#e4ebff"};

/** Pixel flame that grows with the current streak of perfect answers. It burns for about 2 s after each one, then stands still. */
export function StreakFire({ streak, broke }: { streak: number; broke: boolean }) {
  const level = streak >= 10 ? 4 : streak >= 6 ? 3 : streak >= 3 ? 2 : streak >= 1 ? 1 : 0;
  return (
    <span
      className={`fx streak lvl${level}${broke ? " broke" : ""}`}
      role="img"
      aria-label={`Streak ${streak}`}
      title={`Streak ${streak}`}
    >
      <span key={`${streak}-${broke ? 1 : 0}`} className="streak-flame">
        <PixelArt frames={FIRE} palette={level === 4 ? BLUE_FIRE_PALETTE : FIRE_PALETTE} px={2} cycle={0.7} />
      </span>
      {streak > 0 && <b key={streak}>{streak}</b>}
    </span>
  );
}

/** Side view (38x50), used while running. Each part maps a colour to "x y w h" rects joined by ";". Legs (rows 42+) are split so they can swing. */
const SIDE: Record<"body" | "legA" | "legB", Record<string, string>> = {
  body: {
    "#280B03": "12 1 4 1;11 2 1 1;16 2 1 1;10 3 1 1;17 3 1 1;2 4 4 1;9 4 1 1;18 4 1 1;2 5 1 1;5 5 1 1;8 5 1 1;18 5 1 1;3 6 1 1;6 6 2 1;18 6 2 1;4 7 1 1;7 7 1 1;19 7 2 1;5 8 1 1;8 8 1 1;20 8 2 1;6 9 1 1;8 9 1 1;19 9 1 1;22 9 1 1;5 10 2 1;16 10 2 1;23 10 1 1;5 11 1 1;13 11 2 1;24 11 1 1;5 12 1 1;11 12 2 1;25 12 1 1;6 13 5 1;25 13 1 1;7 14 1 9;26 14 1 9;32 18 3 1;18 19 2 1;31 19 1 1;35 19 1 1;18 20 3 1;29 20 3 1;35 20 1 1;18 21 3 1;29 21 1 1;35 21 1 1;29 22 1 1;35 22 1 1;7 23 4 1;21 23 6 1;30 23 1 1;35 23 1 1;6 24 2 1;12 24 1 1;21 24 1 1;24 24 1 1;26 24 1 1;30 24 1 1;34 24 1 1;5 25 1 1;7 25 1 1;12 25 1 1;22 25 2 1;26 25 1 1;29 25 1 1;33 25 1 1;4 26 1 1;7 26 2 1;13 26 1 1;26 26 3 1;33 26 1 1;4 27 1 1;7 27 1 1;10 27 1 1;14 27 1 1;32 27 1 1;3 28 1 1;7 28 1 1;12 28 1 1;16 28 1 1;19 28 6 1;31 28 1 1;3 29 1 1;7 29 1 1;13 29 1 1;17 29 1 1;26 29 5 1;2 30 1 1;7 30 1 1;14 30 1 1;18 30 1 1;26 30 1 1;2 31 1 1;7 31 1 1;14 31 1 1;18 31 7 1;26 31 1 1;2 32 1 1;7 32 1 1;14 32 1 1;18 32 1 1;26 32 1 1;2 33 1 1;7 33 20 1;2 34 1 1;7 34 1 1;15 34 1 1;18 34 1 1;26 34 1 1;3 35 5 1;15 35 1 1;18 35 1 1;26 35 1 1;7 36 1 1;15 36 4 1;26 36 1 1;7 37 1 1;26 37 1 1;7 38 1 1;26 38 1 1;8 39 1 1;25 39 1 1;9 40 1 1;16 40 3 1;25 40 1 1;9 41 7 1;19 41 7 1",
    "#A13B16": "20 9 2 1;18 10 3 1;22 10 1 1;15 11 7 1;23 11 1 1;13 12 10 1;24 12 1 1;11 13 7 1;22 13 1 1;24 13 1 1;9 14 15 1;25 14 1 1;9 15 9 1;23 15 3 1;9 16 8 1;20 16 4 1;25 16 1 1;9 17 17 1;9 18 17 1;9 19 9 1;21 19 5 1;32 19 3 1;9 20 9 1;21 20 5 1;32 20 3 1;9 21 9 1;21 21 5 1;30 21 5 1;9 22 8 1;20 22 6 1;30 22 5 1;11 23 6 1;20 23 1 1;31 23 4 1;13 24 8 1;25 24 1 1;31 24 3 1;6 25 1 1;13 25 9 1;24 25 2 1;30 25 3 1;5 26 2 1;14 26 12 1;29 26 4 1;5 27 2 1;8 27 2 1;15 27 17 1;4 28 3 1;8 28 4 1;17 28 2 1;25 28 5 1;4 29 3 1;8 29 5 1;3 30 4 1;8 30 6 1;3 31 4 1;8 31 6 1;25 31 1 1;3 32 4 1;8 32 6 1;19 32 7 1;3 33 4 1;3 34 4 1",
    "#722509": "18 13 4 1;8 14 1 9;18 15 5 1;17 16 3 1;30 28 1 1",
    "#FFF0D4": "21 10 1 1;22 11 1 1;23 12 1 2;24 14 1 1;24 16 1 1",
    "#11A822": "12 2 4 1;11 3 6 1;10 4 8 1;9 5 9 1;8 6 10 1;8 7 7 1;18 7 1 1;9 8 3 1;17 8 2 1;14 9 3 1",
    "#0C8018": "19 8 1 1;17 9 2 1;7 10 1 1;12 10 4 1;6 11 7 1;6 12 5 1",
    "#C81A24": "15 7 3 1;12 8 5 1;11 9 3 1;10 10 2 1",
    "#961018": "9 9 2 1;8 10 2 1",
    "#FFFFFF": "3 5 1 1;5 6 1 2;7 8 1 2;20 19 1 1",
    "#D4D8DF": "4 5 1 2;6 7 1 2",
    "#F0648B": "17 22 3 2",
    "#F23D68": "22 24 2 1",
    "#5D2B15": "8 24 4 2;9 26 4 1;11 27 3 1;13 28 3 1;14 29 3 1;19 29 6 2;15 30 3 3",
    "#4E2311": "8 34 7 2;19 34 7 2;8 36 3 1;12 36 3 1;19 36 6 1;8 37 2 1;12 37 13 1;9 38 16 1;9 39 7 1;19 39 6 1;10 40 5 1;20 40 5 1",
    "#361609": "18 29 1 1;25 29 1 2;11 36 1 1;25 36 1 3;10 37 2 1;8 38 1 1;16 39 3 1;15 40 1 1;19 40 1 1",
    "#FFCC00": "16 34 2 2",
  },
  legA: {
    "#280B03": "10 42 1 3;14 42 1 3;9 45 1 1;14 45 2 1;9 46 1 1;16 46 1 1;9 47 1 1;16 47 1 1;9 48 1 1;16 48 1 1;9 49 8 1",
    "#A13B16": "11 42 3 1",
    "#6E270C": "11 43 3 1",
    "#4B210E": "11 44 3 1;10 45 4 2;15 46 1 1;10 47 6 1",
    "#341508": "14 46 1 1;10 48 6 1",
  },
  legB: {
    "#280B03": "20 42 1 3;24 42 1 3;19 45 1 1;24 45 2 1;19 46 1 1;26 46 1 1;19 47 1 1;26 47 1 1;19 48 1 1;26 48 1 1;19 49 8 1",
    "#A13B16": "21 42 3 1",
    "#6E270C": "21 43 3 1",
    "#4B210E": "21 44 3 1;20 45 4 2;25 46 1 1;20 47 6 1",
    "#341508": "24 46 1 1;20 48 6 1",
  },
};

function SideRects({ part }: { part: keyof typeof SIDE }) {
  return (
    <>
      {Object.entries(SIDE[part]).map(([fill, rects]) => (
        <g key={fill} fill={fill}>
          {rects.split(";").map((r) => {
            const [x, y, width, height] = r.split(" ");
            return <rect key={r} x={x} y={y} width={width} height={height} />;
          })}
        </g>
      ))}
    </>
  );
}

/** Front view (34x36), used for idle, hop and win. Layers in draw order; each is a list of [colour, "x y w h;..."]. */
const FRONT: Record<"base" | "arm" | "body" | "hat", [string, string][]> = {
  base: [
    ["#321206", "9 27 1 3;12 27 1 5;8 30 1 1;7 31 1 1;7 32 6 1"],
    ["#B84415", "10 27 2 2"],
    ["#6E3516", "10 29 2 1;9 30 3 1;8 31 4 1"],
    ["#321206", "18 27 1 5;21 27 1 2;21 29 2 1;23 30 1 2;19 32 4 1"],
    ["#B84415", "19 27 2 2"],
    ["#6E3516", "19 29 2 1;19 30 4 1"],
    ["#3E1D0C", "19 31 4 1"],
    ["#321206", "7 17 2 1;6 18 1 1;5 19 1 1;8 19 1 1;4 20 1 4;7 20 1 4;8 22 1 1;5 24 2 1"],
    ["#B84415", "7 18 2 1;6 19 2 1;5 20 2 4;7 22 1 1"],
  ],
  arm: [
    ["#321206", "27 12 2 1;26 13 1 1;29 13 1 4;25 14 1 2;27 14 1 1;26 16 1 1;25 17 1 1;28 17 1 1;21 18 4 1;27 18 1 1;26 19 1 1;25 20 1 1;21 21 4 1"],
    ["#B84415", "27 13 2 1;26 14 1 1;28 14 1 1;26 15 3 1;27 16 2 1;26 17 2 1;25 18 2 1;21 19 5 1;21 20 4 1"],
  ],
  body: [
    ["#321206", "12 5 7 1;10 6 2 1;19 6 2 1;9 7 1 1;21 7 1 1;8 8 1 15;22 8 1 15"],
    ["#B84415", "12 6 7 1;10 7 11 1;9 8 13 15"],
    ["#7A2A0A", "9 9 1 13;13 8 4 1;13 10 5 1"],
    ["#FFF0C2", "17 7 2 1;18 8 2 1;19 9 1 2;19 12 1 1"],
    ["#33180B", "9 17 2 1;20 17 2 1;10 18 2 5;19 18 2 5;12 19 7 3"],
    ["#592D14", "12 20 7 1"],
    ["#321206", "8 22 15 1;8 23 1 5;22 23 1 5;14 26 3 1;13 27 1 1;17 27 1 1;9 28 4 1;18 28 4 1"],
    ["#592D14", "9 23 13 3;9 26 5 1;17 26 5 1;9 27 4 1;18 27 4 1"],
    ["#33180B", "9 23 13 1"],
    ["#FFD11A", "10 23 2 2;19 23 2 2"],
    ["#321206", "11 13 2 2"],
    ["#FFFFFF", "11 13 1 1"],
    ["#321206", "18 13 2 2"],
    ["#FFFFFF", "18 13 1 1"],
    ["#FF7EA3", "10 15 2 1;19 15 2 1"],
    ["#321206", "13 15 5 1;13 16 1 1;17 16 1 1;14 17 3 1"],
    ["#FF4D6D", "14 16 3 1"],
  ],
  hat: [
    ["#321206", "10 0 3 1;9 1 1 1;13 1 1 1;2 2 2 1;8 2 1 1;13 2 1 1;2 3 1 1;5 3 1 1;8 3 1 1;13 3 1 1;3 4 1 1;6 4 2 1;13 4 2 1;4 5 1 1;7 5 1 1;15 5 1 1;5 6 1 2;14 6 1 1;9 7 5 1;6 8 3 1"],
    ["#FFFFFF", "3 3 2 1;4 4 1 1;5 5 1 1"],
    ["#C9D4DA", "5 4 1 1;6 5 1 1"],
    ["#229932", "10 1 3 1;9 2 4 2;8 4 3 1;8 5 1 1;12 5 3 1;6 6 2 2;12 6 2 1"],
    ["#156322", "11 5 1 1;9 6 3 1;8 7 1 1"],
    ["#D62238", "11 4 2 1;9 5 2 1;8 6 1 1"],
  ],
};


function FrontRects({ layer }: { layer: keyof typeof FRONT }) {
  return (
    <>
      {FRONT[layer].map(([fill, rects], i) => (
        <g key={i} fill={fill}>
          {rects.split(";").map((r) => {
            const [x, y, width, height] = r.split(" ");
            return <rect key={r} x={x} y={y} width={width} height={height} />;
          })}
        </g>
      ))}
    </>
  );
}

/** The mascot, a pixel sausage in lederhosen and an alpine hat.
 *  idle: front view, completely still. run (about 0.9 s after each answered word, while the bar moves): side view,
 *  legs swing. hop (perfect answer): front view, one jump and a short wave. win (complete screen): a short jump and
 *  wave, then still. Read "Mascot animation rules" in AGENTS.md before changing any of this.
 *  Front view `FRONT` (viewBox 34x36), side view `SIDE` (38x50), drawn at about the same height. Colours are inline fills;
 *  animations are in app/styles/15-v20-mascot.css (CSS block v20, `.char-*` classes). */
export function Char({
  pose,
  px = 2,
  hopKey = 0,
}: {
  pose: "idle" | "run" | "win";
  px?: number;
  hopKey?: number;
}) {
  // side sprite drawn to the same height as the front one (34 sprite rows)
  const unit = (17 * px) / 50;
  // The hop class lives only for the jump itself, so a later class change (run -> idle) cannot replay it.
  const [hopping, setHopping] = React.useState(false);
  React.useEffect(() => {
    if (hopKey <= 0) return;
    setHopping(true);
    const t = window.setTimeout(() => setHopping(false), 1000);
    return () => window.clearTimeout(t);
  }, [hopKey]);
  if (pose === "run")
    return (
      <span className="fx char run">
        <svg
          className="char-svg char-side"
          viewBox="0 0 38 50"
          width={Math.round(38 * unit)}
          height={Math.round(50 * unit)}
          style={{ marginBottom: px }}
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
        >
          <g className="char-body">
            <g className="char-leg-back"><SideRects part="legA" /></g>
            <SideRects part="body" />
            <g className="char-leg-front"><SideRects part="legB" /></g>
          </g>
        </svg>
      </span>
    );
  const scale = px / 2; // front sprite: 1 screen px per sprite px at px=2
  return (
    <span className={`fx char ${pose}${hopping ? " hop" : ""}`}>
      <svg
        className="char-svg"
        viewBox="0 0 34 36"
        width={34 * scale}
        height={36 * scale}
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
      >
        <g transform="translate(2, 1)">
          <FrontRects layer="base" />
          <g className="char-arm-right"><FrontRects layer="arm" /></g>
          <FrontRects layer="body" />
          <g className="char-hat"><FrontRects layer="hat" /></g>
        </g>
      </svg>
    </span>
  );
}

/** Falling pixel confetti for the end of a session: each piece falls once, then all are removed. */
export function Confetti() {
  const colors = ["#b8e65a", "#ffc933", "#ff7a1a", "#4aa3ff", "#e0527a", "#ffffff"];
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: (i * 29 + 7) % 100,
        delay: ((i * 53) % 90) / 100,
        dur: 1.8 + ((i * 17) % 14) / 10,
        size: 5 + ((i * 7) % 3) * 2,
        color: colors[i % colors.length],
        drift: ((i * 13) % 40) - 20,
      })),
    [],
  );
  const [fallen, setFallen] = React.useState(false);
  React.useEffect(() => {
    const t = window.setTimeout(() => setFallen(true), Math.max(...pieces.map((p) => p.delay + p.dur)) * 1000 + 100);
    return () => window.clearTimeout(t);
  }, [pieces]);
  if (fallen) return null;
  return (
    <div className="fx confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            "--drift": `${p.drift}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
