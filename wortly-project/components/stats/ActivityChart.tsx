// Sessions by day chart in the session history (moved from app/page.tsx).
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";

export function ActivityChart({ days }: { days: Array<{ day: string; sessions: number }> }) {
  const locale = useContext(LocaleContext);
  const max = Math.max(1, ...days.map((day) => day.sessions));
  return localizeNode((
    <div className="history-chart-plot" role="img" aria-label={`Sessions by day: ${days.map((day) => `${day.day}: ${day.sessions}`).join(", ")}`}>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        <line x1="42" x2="390" y1="151" y2="151" stroke="#e6ebef" />
        <line x1="42" x2="390" y1="16" y2="16" stroke="#e6ebef" />
        <text x="34" y="155" textAnchor="end">0</text>
        <text x="34" y="20" textAnchor="end">{max}</text>
        {days.map((day, index) => {
          const height = day.sessions / max * 135;
          const x = 48 + index * 49;
          return (
            <g key={index}>
              {day.sessions > 0 && (
                <>
                  <rect x={x} y={151 - height} width="28" height={height} rx="5" fill="#98b970" />
                  <text x={x + 14} y={Math.max(12, 146 - height)} textAnchor="middle">{day.sessions}</text>
                </>
              )}
              <text x={x + 14} y="177" textAnchor="middle">{day.day}</text>
            </g>
          );
        })}
      </svg>
    </div>
  ), locale);
}
