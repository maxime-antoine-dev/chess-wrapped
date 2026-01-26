import { StatCard } from "../../components/StatCard";
import { DonutChart } from "../../components/charts/DonutChart";
import { Visualization } from "../Visualization";
import type { VisualizationContext, TimeClass } from "../types";

function titleCase(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function icon(kind: "bullet" | "blitz" | "rapid" | "fav") {
  const common = {
    width: 18,
    height: 18,
    fill: "none",
    stroke: "rgba(255,255,255,0.9)",
    strokeWidth: 2,
  };

  if (kind === "fav") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M12 3l2.2 6.5H21l-5.4 3.9 2 6.6L12 16.9 6.4 20l2-6.6L3 9.5h6.8z" />
      </svg>
    );
  }

  // simple glyph variations
  if (kind === "bullet") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M7 7h10v10H7z" />
        <path d="M9 9h6v6H9z" />
      </svg>
    );
  }
  if (kind === "blitz") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M13 2L4 14h7l-1 8 10-14h-7z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M6 19h12" />
      <path d="M8 19V6a4 4 0 0 1 8 0v13" />
      <path d="M10 9h4" />
    </svg>
  );
}

export class SlideFormats extends Visualization {
  readonly id = "formats";
  readonly title = "Formats";
  readonly order = 2;

  render(ctx: VisualizationContext) {
    const { meta, formats } = ctx.wrapped;

    const counts = formats.timeClassCounts;
    const total = counts.bullet + counts.blitz + counts.rapid;

    const favorite = formats.favoriteTimeClass;

    const donutData = (["bullet", "blitz", "rapid"] as TimeClass[]).map((tc) => ({
      key: tc,
      label: titleCase(tc),
      value: counts[tc],
    }));

    const pct = (v: number) => (total > 0 ? (v / total) * 100 : 0);

    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Header */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 0.6, textTransform: "uppercase" }}>
            Formats
          </div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <div style={{ fontSize: 22, fontWeight: 820, letterSpacing: -0.6 }}>
              Time controls
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              {meta.username} • {meta.year}
            </div>
          </div>
          <div style={{ fontSize: 12, opacity: 0.65 }}>
            Your split between bullet, blitz and rapid.
          </div>
        </div>

        {/* Favorite callout */}
        <div
          style={{
            borderRadius: 18,
            padding: 12,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
              {icon("fav")}
            </div>
            <div>
              <div style={{ fontSize: 12, opacity: 0.75 }}>Favorite time class</div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: -0.3 }}>
                {favorite ? titleCase(favorite) : "N/A"}
              </div>
            </div>
          </div>

          {favorite ? (
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              {(pct(counts[favorite]) as number).toFixed(1)}%
            </div>
          ) : null}
        </div>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <StatCard
            label="Blitz"
            value={counts.blitz}
            icon={icon("blitz")}
            hint={`${pct(counts.blitz).toFixed(1)}%`}
          />
          <StatCard
            label="Rapid"
            value={counts.rapid}
            icon={icon("rapid")}
            hint={`${pct(counts.rapid).toFixed(1)}%`}
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <StatCard
              label="Bullet"
              value={counts.bullet}
              icon={icon("bullet")}
              hint={`${pct(counts.bullet).toFixed(1)}%`}
            />
          </div>
        </div>

        {/* Donut */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 13, fontWeight: 720, marginBottom: 8, letterSpacing: -0.2 }}>
            Distribution
          </div>

          <DonutChart
            data={donutData}
            centerLabel="Total games"
            centerValue={total.toLocaleString()}
            valueFormatter={(v) => v.toLocaleString()}
            size={250}
            thickness={34}
          />

          <div style={{ marginTop: 10, fontSize: 12, opacity: 0.65 }}>
            Hover a segment (or the legend) to inspect it.
          </div>
        </div>
      </div>
    );
  }
}
