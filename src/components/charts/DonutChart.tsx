import { useMemo, useState } from "react";

export type DonutDatum = {
  key: string;
  label: string;
  value: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function polar(cx: number, cy: number, r: number, a: number) {
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcPath(opts: {
  cx: number;
  cy: number;
  rOuter: number;
  rInner: number;
  start: number; // radians
  end: number; // radians
}) {
  const { cx, cy, rOuter, rInner, start, end } = opts;
  const large = end - start > Math.PI ? 1 : 0;

  const p0 = polar(cx, cy, rOuter, start);
  const p1 = polar(cx, cy, rOuter, end);
  const p2 = polar(cx, cy, rInner, end);
  const p3 = polar(cx, cy, rInner, start);

  // Outer arc clockwise, inner arc counter-clockwise
  return [
    `M ${p0.x} ${p0.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${p1.x} ${p1.y}`,
    `L ${p2.x} ${p2.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${p3.x} ${p3.y}`,
    "Z",
  ].join(" ");
}

export function DonutChart(props: {
  data: DonutDatum[];
  size?: number; // px
  thickness?: number; // px
  centerLabel?: string;
  centerValue?: string;
  valueFormatter?: (v: number) => string;
}) {
  const {
    data,
    size = 260,
    thickness = 34,
    centerLabel,
    centerValue,
    valueFormatter,
  } = props;

  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const w = size;
  const h = size;
  const cx = w / 2;
  const cy = h / 2;
  const rOuter = size / 2 - 8;
  const rInner = rOuter - thickness;

  const total = useMemo(() => {
    const t = data.reduce((s, d) => s + (Number.isFinite(d.value) ? d.value : 0), 0);
    return Math.max(1, t);
  }, [data]);

  // We avoid hard-coded colors (per your constraint vibe). We use a “lightness ladder”
  // so it looks good on dark background while remaining neutral.
  const segments = useMemo(() => {
    let angle = -Math.PI / 2; // start at top
    return data.map((d, idx) => {
      const v = Number.isFinite(d.value) ? d.value : 0;
      const frac = v / total;
      const start = angle;
      const end = angle + frac * Math.PI * 2;
      angle = end;

      const light = 18 + idx * 10; // 18,28,38...
      const fill = `rgba(255,255,255,${clamp(light / 100, 0.16, 0.55)})`;
      const stroke = `rgba(255,255,255,${clamp((light + 10) / 100, 0.2, 0.7)})`;

      return {
        ...d,
        start,
        end,
        frac,
        fill,
        stroke,
      };
    });
  }, [data, total]);

  const fmt = valueFormatter ?? ((v: number) => v.toLocaleString());
  const hovered = hoverKey ? segments.find((s) => s.key === hoverKey) : null;

  const centerMain = hovered
    ? `${hovered.label}`
    : centerLabel ?? "Total";
  const centerSub = hovered
    ? `${fmt(hovered.value)} • ${(hovered.frac * 100).toFixed(1)}%`
    : centerValue ?? fmt(total);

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
      <div style={{ position: "relative", width: "100%", display: "grid", placeItems: "center" }}>
        <svg
          viewBox={`0 0 ${w} ${h}`}
          width="100%"
          height={size}
          style={{ display: "block", maxWidth: 320 }}
        >
          {/* subtle ring background */}
          <circle
            cx={cx}
            cy={cy}
            r={(rOuter + rInner) / 2}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={thickness}
          />

          {segments.map((s, idx) => {
            const isHover = hoverKey === s.key;
            const path = arcPath({
              cx,
              cy,
              rOuter: isHover ? rOuter + 3 : rOuter,
              rInner: isHover ? rInner - 3 : rInner,
              start: s.start,
              end: s.end,
            });

            return (
              <path
                key={s.key}
                d={path}
                fill={isHover ? "rgba(255,255,255,0.32)" : s.fill}
                stroke={isHover ? "rgba(255,255,255,0.55)" : s.stroke}
                strokeWidth={1}
                onMouseEnter={() => setHoverKey(s.key)}
                onMouseLeave={() => setHoverKey(null)}
                style={{
                  cursor: "default",
                  transition: "transform 180ms ease, fill 180ms ease, stroke 180ms ease",
                  transformOrigin: `${cx}px ${cy}px`,
                  transform: isHover ? "scale(1.02)" : "scale(1)",
                  animation: `donutIn 700ms ease-out both`,
                  animationDelay: `${idx * 70}ms`,
                }}
              />
            );
          })}

          <style>
            {`
              @keyframes donutIn {
                from { opacity: 0; transform: scale(0.96); }
                to { opacity: 1; transform: scale(1); }
              }
            `}
          </style>
        </svg>

        {/* Center label */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 0.4, textTransform: "uppercase" }}>
              {centerMain}
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.3, marginTop: 4 }}>
              {centerSub}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
        {segments.map((s) => {
          const isHover = hoverKey === s.key;
          return (
            <div
              key={s.key}
              onMouseEnter={() => setHoverKey(s.key)}
              onMouseLeave={() => setHoverKey(null)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 14,
                background: isHover ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                transition: "background 160ms ease",
                cursor: "default",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background: isHover ? "rgba(255,255,255,0.55)" : s.fill,
                    border: `1px solid ${isHover ? "rgba(255,255,255,0.7)" : s.stroke}`,
                  }}
                />
                <div style={{ fontSize: 13, fontWeight: 650 }}>
                  {s.label}
                </div>
              </div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                {fmt(s.value)} <span style={{ opacity: 0.6 }}>({(s.frac * 100).toFixed(1)}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
