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

/** The mascot, a pixel sausage in lederhosen and an alpine hat: bounces while idle, runs while the bar moves,
 *  hops on a perfect answer, celebrates at the end. One inline SVG (viewBox 56x62). Colours and animations are in
 *  globals.css under `.char-svg` (the short class names like `o`, `sb` are only valid inside it). */
export function Char({
  pose,
  px = 2,
  hopKey = 0,
}: {
  pose: "idle" | "run" | "win";
  px?: number;
  hopKey?: number;
}) {
  const h = 18 * px;
  return (
    <span key={hopKey} className={`fx char ${pose}${hopKey > 0 ? " hop" : ""}`}>
      <svg
        className="char-svg"
        viewBox="0 0 56 62"
        width={Math.round(h * (56 / 62))}
        height={h}
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
      >
        <g className="char-body" transform="translate(1, 1)">
        <g className="char-leg-left">
        <g className="o"><rect x="19" y="47" width="4" height="4"/><rect x="18" y="51" width="6" height="1"/><rect x="17" y="52" width="7" height="1"/><rect x="16" y="53" width="8" height="1"/><rect x="15" y="54" width="9" height="3"/><rect x="16" y="57" width="7" height="1"/></g>
        <g className="sb"><rect x="20" y="47" width="1" height="4"/></g>
        <g className="sl"><rect x="20" y="48" width="1" height="1"/></g>
        <g className="sm"><rect x="21" y="47" width="1" height="3"/></g>
        <g className="sd"><rect x="21" y="50" width="1" height="1"/></g>
        <g className="k"><rect x="19" y="51" width="4" height="1"/><rect x="22" y="52" width="1" height="4"/><rect x="16" y="56" width="7" height="1"/></g>
        <g className="u"><rect x="21" y="52" width="1" height="1"/><rect x="20" y="53" width="2" height="1"/><rect x="18" y="54" width="4" height="1"/><rect x="16" y="55" width="6" height="1"/></g>
        <g className="v"><rect x="17" y="53" width="2" height="1"/><rect x="16" y="54" width="2" height="1"/></g>
        <g className="g"><rect x="19" y="52" width="2" height="1"/><rect x="19" y="53" width="1" height="1"/></g>
        </g>
        <g className="char-leg-right">
        <g className="o"><rect x="31" y="47" width="4" height="4"/><rect x="31" y="51" width="5" height="1"/><rect x="30" y="52" width="8" height="1"/><rect x="30" y="53" width="9" height="2"/><rect x="30" y="55" width="8" height="1"/><rect x="30" y="56" width="6" height="1"/><rect x="31" y="57" width="4" height="1"/></g>
        <g className="sb"><rect x="32" y="47" width="1" height="4"/></g>
        <g className="sl"><rect x="32" y="48" width="1" height="1"/></g>
        <g className="sm"><rect x="33" y="47" width="1" height="3"/></g>
        <g className="sd"><rect x="33" y="50" width="1" height="1"/></g>
        <g className="k"><rect x="31" y="52" width="3" height="1"/><rect x="31" y="53" width="1" height="3"/><rect x="37" y="54" width="1" height="1"/><rect x="35" y="55" width="2" height="1"/><rect x="31" y="56" width="4" height="1"/></g>
        <g className="u"><rect x="32" y="53" width="1" height="1"/><rect x="35" y="53" width="1" height="1"/><rect x="32" y="54" width="4" height="1"/><rect x="32" y="55" width="3" height="1"/></g>
        <g className="v"><rect x="36" y="53" width="2" height="1"/><rect x="36" y="54" width="1" height="1"/></g>
        <g className="g"><rect x="34" y="52" width="1" height="1"/><rect x="33" y="53" width="2" height="1"/></g>
        </g>
        <g className="char-arm-left">
        <g className="o"><rect x="15" y="33" width="4" height="1"/><rect x="14" y="34" width="5" height="1"/><rect x="13" y="35" width="6" height="1"/><rect x="13" y="36" width="4" height="1"/><rect x="12" y="37" width="4" height="3"/><rect x="12" y="40" width="5" height="1"/><rect x="13" y="41" width="4" height="1"/><rect x="14" y="42" width="4" height="1"/><rect x="15" y="43" width="4" height="2"/><rect x="16" y="45" width="2" height="1"/></g>
        <g className="sl"><rect x="15" y="34" width="1" height="1"/><rect x="14" y="35" width="1" height="1"/><rect x="13" y="37" width="1" height="1"/></g>
        <g className="sb"><rect x="16" y="34" width="3" height="1"/><rect x="15" y="35" width="1" height="1"/><rect x="14" y="36" width="2" height="1"/><rect x="14" y="37" width="1" height="1"/><rect x="13" y="38" width="1" height="2"/><rect x="13" y="40" width="2" height="1"/><rect x="14" y="41" width="2" height="1"/><rect x="15" y="42" width="2" height="1"/><rect x="16" y="43" width="2" height="1"/><rect x="17" y="44" width="1" height="1"/></g>
        <g className="sm"><rect x="16" y="35" width="1" height="1"/><rect x="14" y="38" width="1" height="2"/><rect x="15" y="40" width="1" height="1"/><rect x="16" y="44" width="1" height="1"/></g>
        </g>
        <g className="char-arm-right">
        <g className="o"><rect x="42" y="22" width="1" height="1"/><rect x="44" y="22" width="1" height="1"/><rect x="41" y="23" width="5" height="1"/><rect x="40" y="24" width="7" height="1"/><rect x="40" y="25" width="6" height="1"/><rect x="41" y="26" width="5" height="3"/><rect x="40" y="29" width="5" height="1"/><rect x="39" y="30" width="5" height="1"/><rect x="38" y="31" width="5" height="1"/><rect x="35" y="32" width="7" height="1"/><rect x="35" y="33" width="6" height="1"/><rect x="35" y="34" width="5" height="1"/><rect x="35" y="35" width="4" height="1"/></g>
        <g className="sl"><rect x="42" y="27" width="1" height="2"/><rect x="41" y="29" width="1" height="1"/><rect x="40" y="30" width="1" height="1"/><rect x="39" y="31" width="1" height="1"/><rect x="38" y="32" width="1" height="1"/></g>
        <g className="sb"><rect x="42" y="23" width="1" height="1"/><rect x="44" y="23" width="1" height="1"/><rect x="42" y="24" width="4" height="1"/><rect x="41" y="25" width="4" height="1"/><rect x="42" y="26" width="2" height="1"/><rect x="43" y="27" width="1" height="2"/><rect x="42" y="29" width="1" height="1"/><rect x="41" y="30" width="1" height="1"/><rect x="40" y="31" width="1" height="1"/><rect x="39" y="32" width="1" height="1"/><rect x="35" y="33" width="4" height="1"/><rect x="35" y="34" width="2" height="1"/></g>
        <g className="sm"><rect x="44" y="26" width="1" height="3"/><rect x="43" y="29" width="1" height="1"/><rect x="42" y="30" width="1" height="1"/><rect x="41" y="31" width="1" height="1"/><rect x="40" y="32" width="1" height="1"/><rect x="39" y="33" width="1" height="1"/><rect x="37" y="34" width="2" height="1"/></g>
        </g>
        <g className="char-sausage">
        <g className="o"><rect x="21" y="11" width="6" height="1"/><rect x="19" y="12" width="10" height="1"/><rect x="17" y="13" width="14" height="1"/><rect x="16" y="14" width="16" height="1"/><rect x="15" y="15" width="18" height="1"/><rect x="15" y="16" width="19" height="1"/><rect x="15" y="17" width="20" height="2"/><rect x="15" y="19" width="21" height="1"/><rect x="16" y="20" width="20" height="2"/><rect x="16" y="22" width="21" height="1"/><rect x="17" y="23" width="20" height="15"/><rect x="18" y="38" width="18" height="2"/><rect x="19" y="40" width="16" height="1"/></g>
        <g className="sb"><rect x="21" y="12" width="6" height="1"/><rect x="19" y="13" width="10" height="1"/><rect x="17" y="14" width="14" height="1"/><rect x="16" y="15" width="16" height="1"/><rect x="16" y="16" width="17" height="1"/><rect x="16" y="17" width="18" height="2"/><rect x="16" y="19" width="19" height="1"/><rect x="17" y="20" width="18" height="2"/><rect x="17" y="22" width="19" height="1"/><rect x="18" y="23" width="18" height="15"/><rect x="19" y="38" width="16" height="2"/></g>
        <g className="sm"><rect x="27" y="13" width="2" height="1"/><rect x="29" y="14" width="2" height="1"/><rect x="16" y="15" width="7" height="1"/><rect x="31" y="15" width="1" height="1"/><rect x="16" y="16" width="5" height="1"/><rect x="32" y="16" width="1" height="1"/><rect x="16" y="17" width="1" height="3"/><rect x="33" y="17" width="1" height="2"/><rect x="34" y="19" width="1" height="3"/><rect x="17" y="20" width="1" height="2"/><rect x="34" y="22" width="2" height="1"/><rect x="18" y="23" width="1" height="15"/><rect x="34" y="23" width="2" height="14"/><rect x="33" y="37" width="2" height="2"/><rect x="21" y="19" width="2" height="1"/><rect x="23" y="18" width="2" height="1"/><rect x="25" y="17" width="2" height="1"/><rect x="23" y="22" width="2" height="1"/><rect x="25" y="21" width="2" height="1"/><rect x="27" y="20" width="2" height="1"/><rect x="24" y="35" width="3" height="1"/><rect x="27" y="34" width="3" height="1"/></g>
        <g className="sd"><rect x="35" y="23" width="1" height="14"/><rect x="34" y="37" width="1" height="2"/><rect x="25" y="16" width="2" height="1"/><rect x="23" y="17" width="2" height="1"/><rect x="21" y="18" width="2" height="1"/><rect x="20" y="19" width="1" height="1"/><rect x="27" y="19" width="2" height="1"/><rect x="25" y="20" width="2" height="1"/><rect x="23" y="21" width="2" height="1"/><rect x="22" y="22" width="1" height="1"/><rect x="28" y="33" width="2" height="1"/><rect x="25" y="34" width="3" height="1"/><rect x="24" y="35" width="1" height="1"/></g>
        <g className="sl"><rect x="26" y="13" width="2" height="1"/><rect x="28" y="14" width="1" height="1"/><rect x="29" y="15" width="2" height="1"/><rect x="30" y="16" width="2" height="1"/><rect x="31" y="17" width="2" height="2"/><rect x="32" y="19" width="1" height="3"/><rect x="20" y="29" width="1" height="5"/><rect x="21" y="30" width="1" height="4"/></g>
        <g className="sh"><rect x="28" y="14" width="1" height="1"/><rect x="29" y="15" width="1" height="1"/><rect x="30" y="16" width="1" height="1"/><rect x="31" y="17" width="1" height="2"/><rect x="32" y="19" width="1" height="1"/></g>
        </g>
        <g className="char-hosen">
        <g className="ld1"><rect x="17" y="33" width="3" height="1"/><rect x="18" y="34" width="3" height="2"/><rect x="19" y="36" width="3" height="3"/><rect x="20" y="39" width="3" height="2"/><rect x="34" y="33" width="3" height="1"/><rect x="33" y="34" width="3" height="2"/><rect x="32" y="36" width="3" height="3"/><rect x="31" y="39" width="3" height="2"/></g>
        <g className="ld2"><rect x="18" y="33" width="1" height="1"/><rect x="19" y="34" width="1" height="2"/><rect x="20" y="36" width="1" height="3"/><rect x="21" y="39" width="1" height="2"/><rect x="35" y="33" width="1" height="1"/><rect x="34" y="34" width="1" height="2"/><rect x="33" y="36" width="1" height="3"/><rect x="32" y="39" width="1" height="2"/></g>
        <g className="ld3"><rect x="19" y="35" width="1" height="1"/><rect x="20" y="37" width="1" height="1"/><rect x="34" y="35" width="1" height="1"/><rect x="33" y="37" width="1" height="1"/></g>
        <g className="ld1"><rect x="21" y="36" width="12" height="3"/></g>
        <g className="ld2"><rect x="21" y="37" width="12" height="1"/></g>
        <g className="ld4"><rect x="24" y="37" width="1" height="1"/><rect x="26" y="37" width="2" height="1"/><rect x="29" y="37" width="1" height="1"/></g>
        <g className="o"><rect x="17" y="40" width="20" height="6"/><rect x="17" y="46" width="9" height="1"/><rect x="28" y="46" width="9" height="1"/><rect x="18" y="47" width="7" height="2"/><rect x="29" y="47" width="7" height="2"/></g>
        <g className="ld2"><rect x="18" y="41" width="18" height="4"/><rect x="18" y="45" width="7" height="2"/><rect x="29" y="45" width="7" height="2"/><rect x="19" y="47" width="5" height="1"/><rect x="30" y="47" width="5" height="1"/></g>
        <g className="ld1"><rect x="18" y="41" width="18" height="1"/><rect x="23" y="43" width="8" height="1"/><rect x="26" y="44" width="2" height="1"/></g>
        <g className="ld3"><rect x="23" y="42" width="8" height="1"/><rect x="19" y="43" width="2" height="1"/><rect x="33" y="43" width="2" height="1"/></g>
        <g className="ld4"><rect x="22" y="43" width="1" height="2"/><rect x="31" y="43" width="1" height="2"/><rect x="20" y="44" width="1" height="1"/><rect x="33" y="44" width="1" height="1"/><rect x="19" y="46" width="1" height="1"/><rect x="21" y="46" width="1" height="1"/><rect x="23" y="46" width="1" height="1"/><rect x="30" y="46" width="1" height="1"/><rect x="32" y="46" width="1" height="1"/><rect x="34" y="46" width="1" height="1"/></g>
        <g className="g"><rect x="21" y="41" width="1" height="1"/><rect x="32" y="41" width="1" height="1"/><rect x="24" y="42" width="1" height="1"/><rect x="29" y="42" width="1" height="1"/></g>
        </g>
        <g className="char-face">
        <g className="o"><rect x="21" y="22" width="2" height="1"/><rect x="20" y="23" width="1" height="1"/><rect x="30" y="22" width="2" height="1"/><rect x="32" y="23" width="1" height="1"/></g>
        <g className="o"><rect x="20" y="24" width="3" height="1"/><rect x="19" y="25" width="1" height="3"/><rect x="23" y="25" width="1" height="3"/><rect x="20" y="28" width="3" height="1"/></g>
        <g className="w"><rect x="20" y="25" width="3" height="3"/></g>
        <g className="o"><rect x="21" y="26" width="2" height="2"/></g>
        <g className="w"><rect x="21" y="26" width="1" height="1"/></g>
        <g className="o"><rect x="31" y="24" width="3" height="1"/><rect x="30" y="25" width="1" height="3"/><rect x="34" y="25" width="1" height="3"/><rect x="31" y="28" width="3" height="1"/></g>
        <g className="w"><rect x="31" y="25" width="3" height="3"/></g>
        <g className="o"><rect x="31" y="26" width="2" height="2"/></g>
        <g className="w"><rect x="31" y="26" width="1" height="1"/></g>
        <g className="pk"><rect x="18" y="29" width="3" height="1"/><rect x="33" y="29" width="3" height="1"/></g>
        <g className="o"><rect x="24" y="29" width="6" height="2"/><rect x="24" y="31" width="1" height="1"/><rect x="29" y="31" width="1" height="1"/><rect x="25" y="32" width="4" height="1"/></g>
        <g className="tg"><rect x="25" y="31" width="4" height="1"/></g>
        </g>
        <g className="char-hat">
        <g className="o"><rect x="24" y="3" width="2" height="1"/><rect x="23" y="4" width="3" height="1"/><rect x="20" y="5" width="6" height="1"/><rect x="17" y="6" width="9" height="1"/><rect x="16" y="7" width="9" height="1"/><rect x="15" y="8" width="11" height="1"/><rect x="15" y="9" width="12" height="1"/><rect x="15" y="10" width="11" height="1"/><rect x="13" y="11" width="12" height="1"/><rect x="12" y="12" width="10" height="1"/><rect x="11" y="13" width="9" height="1"/><rect x="11" y="14" width="5" height="1"/><rect x="12" y="15" width="2" height="1"/></g>
        <g className="w"><rect x="24" y="4" width="1" height="1"/><rect x="23" y="5" width="1" height="3"/><rect x="21" y="8" width="1" height="1"/></g>
        <g className="hf"><rect x="24" y="5" width="1" height="2"/><rect x="22" y="8" width="1" height="1"/></g>
        <g className="hg3"><rect x="17" y="7" width="1" height="1"/><rect x="16" y="8" width="1" height="1"/><rect x="13" y="12" width="1" height="1"/><rect x="12" y="13" width="1" height="1"/></g>
        <g className="hg2"><rect x="20" y="6" width="1" height="1"/><rect x="18" y="7" width="3" height="1"/><rect x="17" y="8" width="3" height="1"/><rect x="16" y="9" width="3" height="1"/><rect x="24" y="9" width="2" height="1"/><rect x="16" y="10" width="2" height="1"/><rect x="14" y="12" width="3" height="1"/><rect x="13" y="13" width="2" height="1"/></g>
        <g className="hg1"><rect x="21" y="6" width="1" height="2"/><rect x="20" y="8" width="1" height="1"/><rect x="19" y="9" width="1" height="1"/><rect x="23" y="9" width="1" height="2"/><rect x="24" y="10" width="1" height="1"/><rect x="19" y="11" width="4" height="1"/><rect x="17" y="12" width="3" height="1"/><rect x="15" y="13" width="2" height="1"/><rect x="12" y="14" width="2" height="1"/></g>
        <g className="hr2"><rect x="20" y="9" width="3" height="1"/><rect x="18" y="10" width="3" height="1"/><rect x="17" y="11" width="2" height="1"/></g>
        <g className="hr1"><rect x="22" y="10" width="1" height="1"/><rect x="16" y="11" width="1" height="1"/><rect x="19" y="11" width="1" height="1"/></g>
        <g className="g"><rect x="21" y="10" width="1" height="1"/></g>
        </g>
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
