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

const BROWN = "#713B1D";

/** The mascot, a pretzel with arms and legs: runs while the bar moves, hops on a perfect answer, celebrates at the end.
 *  Drawn as one inline SVG. It carries the `px` class so the shared CSS animations (bob, run) apply to it. */
export function Char({
  pose,
  px = 2,
  hopKey = 0,
}: {
  pose: "idle" | "run" | "win";
  px?: number;
  hopKey?: number;
}) {
  return (
    <span key={hopKey} className={`fx char ${pose}${hopKey > 0 ? " hop" : ""}`}>
      <svg
        className="px"
        viewBox="30 44 180 172"
        width={Math.round(14 * px * (180 / 172))}
        height={14 * px}
        aria-hidden="true"
        focusable="false"
      >
        <g stroke={BROWN} strokeWidth="9" strokeLinecap="round" fill="none">
          <path d="M75 132 L49 148 L39 140" />
          <path d="M165 132 L191 148 L201 140" />
          <path d="M99 171 L91 199 L76 204" />
          <path d="M141 171 L149 199 L164 204" />
        </g>
        <g fill={BROWN}>
          <ellipse cx="70" cy="205" rx="13" ry="7" transform="rotate(-15 70 205)" />
          <ellipse cx="170" cy="205" rx="13" ry="7" transform="rotate(15 170 205)" />
        </g>
        <path
          d="M120 159 C94 159 56 135 48 104 C40 73 63 48 88 60 C105 68 111 92 120 108 C129 92 135 68 152 60 C177 48 200 73 192 104 C184 135 146 159 120 159Z"
          fill="#B96829"
          stroke={BROWN}
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <path d="M77 91 C78 76 94 77 99 94 L112 125 C96 120 79 108 77 91Z" fill="#F5C17A" />
        <path d="M163 91 C162 76 146 77 141 94 L128 125 C144 120 161 108 163 91Z" fill="#F5C17A" />
        <g fill="#3D2419">
          <ellipse cx="105" cy="126" rx="4" ry="6" />
          <ellipse cx="135" cy="126" rx="4" ry="6" />
        </g>
        <path d="M110 139 Q120 149 130 139" fill="none" stroke="#3D2419" strokeWidth="3.5" strokeLinecap="round" />
        <g fill="#E88D78" opacity=".8">
          <ellipse cx="91" cy="137" rx="8" ry="4" />
          <ellipse cx="149" cy="137" rx="8" ry="4" />
        </g>
        <g fill="#FFF1D6">
          <ellipse cx="83" cy="66" rx="3" ry="5" transform="rotate(-30 83 66)" />
          <ellipse cx="157" cy="66" rx="3" ry="5" transform="rotate(30 157 66)" />
          <ellipse cx="120" cy="87" rx="3" ry="5" />
          <ellipse cx="65" cy="99" rx="3" ry="5" />
          <ellipse cx="175" cy="99" rx="3" ry="5" />
        </g>
      </svg>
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
