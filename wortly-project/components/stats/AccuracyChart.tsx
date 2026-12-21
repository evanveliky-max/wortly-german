// Accuracy by session chart in the session history (moved from app/page.tsx).
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";

export function AccuracyChart({ points }: { points: Array<{ session: number; accuracy: number }> }) {
  const locale = useContext(LocaleContext);
  const x = (index: number) => points.length === 1 ? 215 : 42 + index * 346 / (points.length - 1);
  const y = (accuracy: number) => 150 - accuracy * 1.35;
  return localizeNode((
    <div className="history-chart-plot" role="img" aria-label={`Accuracy by session: ${points.map((point) => `${point.session}: ${point.accuracy}%`).join(", ")}`}>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        {[0, 50, 100].map((value) => (
          <g key={value}>
            <line x1="42" x2="388" y1={y(value)} y2={y(value)} stroke="#e6ebef" />
            <text x="34" y={y(value) + 4} textAnchor="end">{value}%</text>
          </g>
        ))}
        <polyline points={points.map((point, index) => `${x(index)},${y(point.accuracy)}`).join(" ")} fill="none" stroke="#527d3c" strokeWidth="3" strokeLinejoin="round" />
        {points.map((point, index) => (
          <g key={index}>
            <circle cx={x(index)} cy={y(point.accuracy)} r="4.5" fill="#527d3c" />
            <text x={x(index)} y="177" textAnchor="middle">#{point.session}</text>
          </g>
        ))}
      </svg>
    </div>
  ), locale);
}
