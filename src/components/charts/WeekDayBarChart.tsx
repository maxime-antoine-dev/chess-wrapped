import { useMemo, useState } from "react";

type DayDatum = { weekday: number; games: number }; // 0=Mon..6=Sun

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WeekdayBars(props: {
  data: DayDatum[];
  height?: number;
  title?: string;
}) {
  const { data, height = 170, title = "By weekday" } = props;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 360;
  const pad = { top: 18, right: 12, bottom: 30, left: 18 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const normalized = useMemo(() => {
    const m = new Map<number, number>();
    for (const d of data) m.set(d.weekday, d.games);
    return Array.from({ length: 7 }, (_, i) => ({ weekday: i, games: m.get(i) ?? 0 }));
  }, [data]);

  const maxV = useMemo(() => Math.max(1, ...normalized.map((d) => d.games)), [normalized]);
  const total = useMemo(() => normalized.reduce((s, d) => s + d.games, 0), [normalized]);

  const n = 7;
  const gap = 10;
  const barW = Math.max(22, (innerW - gap * (n - 1)) / n);

  const points = useMemo(() => {
    return normalized.map((d, i) => {
      const x = pad.left + i * (barW + gap);
      const hPx = (d.games / maxV) * innerH;
      const y = pad.top + (innerH - hPx);
      return { ...d, i, x, y, hPx };
    });
  }, [normalized, barW, gap, maxV, innerH, pad.left, pad.top]);

  const peak = useMemo(() => {
    let bestI = 0;
    let bestV = -1;
    for (const p of points) {
      if (p.games > bestV) {
        bestV = p.games;
        bestI = p.i;
      }
    }
    return { idx: bestI, games: bestV };
  }, [points]);

  const hover = hoverIdx != null ? points[hoverIdx] : null;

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
          peak {WD[peak.idx]} • {peak.games.toLocaleString()}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ display: "block" }}>
        <line
          x1={pad.left}
          y1={pad.top + innerH}
          x2={pad.left + innerW}
          y2={pad.top + innerH}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />

        {points.map((p) => {
          const isHover = hoverIdx === p.i;
          const isPeak = p.i === peak.idx;

          const fill = isHover
            ? "rgba(255,255,255,0.26)"
            : isPeak
            ? "rgba(255,255,255,0.18)"
            : "rgba(255,255,255,0.12)";

          const stroke = isHover ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.18)";

          return (
            <g
              key={p.i}
              onMouseEnter={() => setHoverIdx(p.i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: "default" }}
            >
              <rect
                x={p.x}
                y={p.y}
                width={barW}
                height={p.hPx}
                rx={10}
                fill={fill}
                stroke={stroke}
                strokeWidth={1}
                style={{
                  transition: "fill 160ms ease, stroke 160ms ease, transform 160ms ease",
                  transformOrigin: `${p.x + barW / 2}px ${pad.top + innerH}px`,
                  transform: isHover ? "scaleY(1.05)" : "scaleY(1)",
                  animation: "wdBarsIn 650ms ease-out both",
                  animationDelay: `${p.i * 55}ms`,
                }}
              />
              <text
                x={p.x + barW / 2}
                y={pad.top + innerH + 22}
                textAnchor="middle"
                fontSize="11"
                fill={isHover ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.65)"}
                style={{ transition: "fill 160ms ease" }}
              >
                {WD[p.i]}
              </text>
            </g>
          );
        })}

        <style>
          {`
            @keyframes wdBarsIn {
              from { opacity: 0; transform: scaleY(0.25); }
              to { opacity: 1; transform: scaleY(1); }
            }
          `}
        </style>
      </svg>

      {hover ? (
        <div
          style={{
            position: "absolute",
            left: clamp(((hover.x + barW / 2) / width) * 100, 12, 88) + "%",
            top: 44,
            transform: "translateX(-50%)",
            padding: "8px 10px",
            borderRadius: 12,
            background: "rgba(10, 14, 28, 0.92)",
            border: "1px solid rgba(255,255,255,0.10)",
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            pointerEvents: "none",
            minWidth: 150,
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.8 }}>{WD[hover.weekday]}</div>
          <div style={{ fontSize: 16, fontWeight: 780 }}>{hover.games.toLocaleString()} games</div>
          <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>
            {total > 0 ? ((hover.games / total) * 100).toFixed(1) : "0.0"}%
          </div>
        </div>
      ) : null}
    </div>
  );
}
