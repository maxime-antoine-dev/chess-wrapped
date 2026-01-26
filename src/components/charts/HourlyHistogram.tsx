import { useMemo, useState } from "react";

type HourDatum = { hour: number; games: number };

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hourLabel(h: number) {
  return `${String(h).padStart(2, "0")}`;
}

export function HourlyHistogram(props: {
  data: HourDatum[];
  height?: number;
  title?: string;
}) {
  const { data, height = 210, title = "By hour" } = props;
  const [hoverHour, setHoverHour] = useState<number | null>(null);

  const width = 360;
  const pad = { top: 18, right: 12, bottom: 34, left: 18 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxV = useMemo(() => Math.max(1, ...data.map((d) => d.games)), [data]);
  const total = useMemo(() => data.reduce((s, d) => s + d.games, 0), [data]);

  const n = 24;
  const gap = 4;
  const barW = Math.max(6, (innerW - gap * (n - 1)) / n);

  const points = useMemo(() => {
    // ensure 0..23 present
    const m = new Map<number, number>();
    for (const d of data) m.set(d.hour, d.games);
    const arr = [];
    for (let h = 0; h < 24; h++) {
      const v = m.get(h) ?? 0;
      const x = pad.left + h * (barW + gap);
      const hPx = (v / maxV) * innerH;
      const y = pad.top + (innerH - hPx);
      arr.push({ hour: h, games: v, x, y, hPx });
    }
    return arr;
  }, [data, barW, gap, innerH, maxV, pad.left, pad.top]);

  const hovered = hoverHour != null ? points[hoverHour] : null;

  const peak = useMemo(() => {
    let bestH = 0;
    let bestV = -1;
    for (const p of points) {
      if (p.games > bestV) {
        bestV = p.games;
        bestH = p.hour;
      }
    }
    return { hour: bestH, games: bestV };
  }, [points]);

  return (
    <div
      style={{
        borderRadius: 18,
        padding: 14,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 720, letterSpacing: -0.2 }}>{title}</div>
        <div style={{ fontSize: 12, opacity: 0.65 }}>
          peak {hourLabel(peak.hour)}h • {peak.games.toLocaleString()}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ display: "block" }}>
        {/* baseline */}
        <line
          x1={pad.left}
          y1={pad.top + innerH}
          x2={pad.left + innerW}
          y2={pad.top + innerH}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />

        {/* subtle highlight band for peak/hover */}
        {hovered ? (
          <rect
            x={hovered.x - 2}
            y={pad.top}
            width={barW + 4}
            height={innerH}
            rx={10}
            fill="rgba(255,255,255,0.05)"
          />
        ) : null}

        {points.map((p) => {
          const isHover = hoverHour === p.hour;
          const isPeak = p.hour === peak.hour;
          const fill = isHover
            ? "rgba(255,255,255,0.26)"
            : isPeak
            ? "rgba(255,255,255,0.18)"
            : "rgba(255,255,255,0.12)";
          const stroke = isHover
            ? "rgba(255,255,255,0.55)"
            : "rgba(255,255,255,0.18)";

          return (
            <g
              key={p.hour}
              onMouseEnter={() => setHoverHour(p.hour)}
              onMouseLeave={() => setHoverHour(null)}
              style={{ cursor: "default" }}
            >
              <rect
                x={p.x}
                y={p.y}
                width={barW}
                height={p.hPx}
                rx={8}
                fill={fill}
                stroke={stroke}
                strokeWidth={1}
                style={{
                  transition: "fill 160ms ease, stroke 160ms ease, transform 160ms ease",
                  transformOrigin: `${p.x + barW / 2}px ${pad.top + innerH}px`,
                  transform: isHover ? "scaleY(1.04)" : "scaleY(1)",
                  animation: "hourBarsIn 650ms ease-out both",
                  animationDelay: `${p.hour * 12}ms`,
                }}
              />
            </g>
          );
        })}

        {/* x labels: 0, 6, 12, 18, 23 */}
        {[0, 6, 12, 18, 23].map((h) => {
          const x = pad.left + h * (barW + gap) + barW / 2;
          return (
            <text
              key={h}
              x={x}
              y={pad.top + innerH + 22}
              textAnchor="middle"
              fontSize="11"
              fill="rgba(255,255,255,0.65)"
            >
              {hourLabel(h)}
            </text>
          );
        })}

        <style>
          {`
            @keyframes hourBarsIn {
              from { opacity: 0; transform: scaleY(0.25); }
              to { opacity: 1; transform: scaleY(1); }
            }
          `}
        </style>
      </svg>

      {hovered ? (
        <div
          style={{
            position: "absolute",
            left: clamp((hovered.x / width) * 100, 8, 86) + "%",
            top: 44,
            transform: "translateX(-50%)",
            padding: "8px 10px",
            borderRadius: 12,
            background: "rgba(10, 14, 28, 0.92)",
            border: "1px solid rgba(255,255,255,0.10)",
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            pointerEvents: "none",
            minWidth: 140,
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.8 }}>{hourLabel(hovered.hour)}:00</div>
          <div style={{ fontSize: 16, fontWeight: 780 }}>{hovered.games.toLocaleString()} games</div>
          <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>
            {total > 0 ? ((hovered.games / total) * 100).toFixed(1) : "0.0"}%
          </div>
        </div>
      ) : null}
    </div>
  );
}
