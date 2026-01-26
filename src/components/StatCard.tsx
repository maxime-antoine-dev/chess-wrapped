import type { ReactNode } from "react";
import { useCountUp } from "./CountUp";

export function StatCard(props: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  icon?: ReactNode;
  hint?: string;
}) {
  const { label, value, decimals = 0, suffix = "", icon, hint } = props;
  const { formatted } = useCountUp({ value, decimals, durationMs: 950 });

  return (
    <div
      style={{
        borderRadius: 18,
        padding: 14,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {icon ? (
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              display: "grid",
              placeItems: "center",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {icon}
          </div>
        ) : null}

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>{label}</div>
          <div style={{ fontSize: 26, fontWeight: 750, letterSpacing: -0.4 }}>
            {formatted}
            {suffix ? (
              <span style={{ fontSize: 14, opacity: 0.8, marginLeft: 6 }}>
                {suffix}
              </span>
            ) : null}
          </div>
          {hint ? (
            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>
              {hint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
