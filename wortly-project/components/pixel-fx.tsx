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
const MONKEY_A: Frame = ["....DDDD....", "..DDSSSSDD..", "..DSHHSSSD..", "..DSHSSSSD..", "..DSESSESD..", "..DSSSSSSD..", "..DSSDDSSD..", "..DSSSSSSD..", "..DSSSSSSD..", "..DDSSSSDD..", "....DDDD....", "...D....D...", "...D....D...", "..DD....DD.."];
const MONKEY_B: Frame = ["....DDDD....", "..DDSSSSDD..", "..DSHHSSSD..", "..DSHSSSSD..", "..DSESSESD..", "..DSSSSSSD..", "..DSSDDSSD..", "..DSSSSSSD..", "..DSSSSSSD..", "..DDSSSSDD..", "....DDDD....", "....D..D....", "....D..D....", "...DD..DD..."];
const MONKEY_HOP: Frame = ["....DDDD....", "..DDSSSSDD..", "..DSHHSSSD..", "D.DSHSSSSD.D", "DDDSESSESDDD", "..DSSSSSSD..", "..DSSDDSSD..", "..DSSSSSSD..", "..DSSSSSSD..", "..DDSSSSDD..", "....DDDD....", "...DD..DD...", "...D....D...", "...DD..DD..."];
const MONKEY_PALETTE = {"S": "#c9573a", "H": "#e8866a", "D": "#7a2a1c", "E": "#1d1a17"};

/** Pixel flame that grows with the current streak of perfect answers. */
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
        <PixelArt frames={FIRE} palette={FIRE_PALETTE} px={2} cycle={0.7} />
      </span>
      {streak > 0 && <b key={streak}>{streak}</b>}
    </span>
  );
}

/** Pixel sausage with legs (still named Monkey in code): runs while the bar moves, hops on a perfect answer, celebrates at the end. */
export function Monkey({
  pose,
  px = 2,
  hopKey = 0,
}: {
  pose: "idle" | "run" | "win";
  px?: number;
  hopKey?: number;
}) {
  const frames = pose === "run" ? [MONKEY_A, MONKEY_B] : pose === "win" ? [MONKEY_HOP, MONKEY_A] : [MONKEY_A];
  return (
    <span key={hopKey} className={`fx monkey ${pose}${hopKey > 0 ? " hop" : ""}`}>
      <PixelArt frames={frames} palette={MONKEY_PALETTE} px={px} cycle={pose === "win" ? 0.5 : 0.32} />
    </span>
  );
}

/** Falling pixel confetti for the end of a session. */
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
