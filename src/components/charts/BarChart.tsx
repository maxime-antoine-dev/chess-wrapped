import { useMemo, useState } from "react";

type Datum = { label: string; value: number };

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function BarChart(props: {
  data: Datum[];
  height?: number;
  yLabel?: string;
  valueFormatter?: (v: number) => string;
}) {
  const { data, height = 190, yLabel, valueFormatter } = props;

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 360; // internal svg viewBox width for consistent layout
  const pad = { top: 16, right: 14, bottom: 28, left: 18 };

  const maxV = useMemo(() => {
    const m = Math.max(1, ...data.map((d) => (Number.isFinite(d.value) ? d.value : 0)));
    return m;
  }, [data]);

  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const barW = useMemo(() => {
    const n = Math.max(1, data.length);
    const gap = 8;
    const w = (innerW - gap * (n - 1)) / n;
    return Math.max(8, w);
  }, [data.length, innerW]);

  const gap = 8;

  const points = useMemo(() => {
    return data.map((d, i) => {
      const v = Number.isFinite(d.value) ? d.value : 0;
      const x = pad.left + i * (barW + gap);
      const h = (v / maxV) * innerH;
      const y = pad.top + (innerH - h);
      return { ...d, i, x, y, h };
    });
  }, [data, barW, maxV, innerH, pad.left, pad.top]);

  const fmt = valueFormatter ?? ((v: number) => v.toLocaleString());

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
        <div style={{ fontSize: 13, opacity: 0.8 }}>{yLabel ?? "Distribution"}</div>
        <div style={{ fontSize: 12, opacity: 0.6 }}>max {fmt(maxV)}</div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        style={{ display: "block" }}
      >
        {/* baseline */}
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
          const r = 10;

          // subtle glow on hover
          const fill = isHover ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)";
          const stroke = isHover ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.18)";

          return (
            <g
              key={p.i}
              onMouseEnter={() => setHoverIdx(p.i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: "default" }}
            >
              {/* bar */}
              <rect
                x={p.x}
                y={p.y}
                width={barW}
                height={p.h}
                rx={r}
                fill={fill}
                stroke={stroke}
                strokeWidth={1}
                style={{
                  transition: "fill 160ms ease, stroke 160ms ease, transform 160ms ease",
                  transformOrigin: `${p.x + barW / 2}px ${p.y + p.h}px`,
                  transform: isHover ? "scale(1.03)" : "scale(1)",
                  animation: "barGrow 650ms ease-out both",
                }}
              />

              {/* label */}
              <text
                x={p.x + barW / 2}
                y={pad.top + innerH + 18}
                textAnchor="middle"
                fontSize="11"
                fill={isHover ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.65)"}
                style={{ transition: "fill 160ms ease" }}
              >
                {p.label}
              </text>
            </g>
          );
        })}

        {/* keyframes via svg <style> */}
        <style>
          {`
          @keyframes barGrow {
            from { opacity: 0; transform: scaleY(0.25); }
            to { opacity: 1; transform: scaleY(1); }
          }
        `}
        </style>
      </svg>

      {/* tooltip */}
      {hover ? (
        <div
          style={{
            position: "absolute",
            left: clamp((hover.x / width) * 100, 8, 80) + "%",
            top: 44,
            transform: "translateX(-50%)",
            padding: "8px 10px",
            borderRadius: 12,
            background: "rgba(10, 14, 28, 0.92)",
            border: "1px solid rgba(255,255,255,0.10)",
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            pointerEvents: "none",
            minWidth: 110,
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.8 }}>{hover.label}</div>
          <div style={{ fontSize: 16, fontWeight: 750 }}>{fmt(hover.value)}</div>
        </div>
      ) : null}
    </div>
  );
}
