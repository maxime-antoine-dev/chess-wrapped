import { StatCard } from "../../components/StatCard";
import { BarChart } from "../../components/charts/BarChart";
import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

function monthLabel(mm: string) {
  const map: Record<string, string> = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "May",
    "06": "Jun",
    "07": "Jul",
    "08": "Aug",
    "09": "Sep",
    "10": "Oct",
    "11": "Nov",
    "12": "Dec",
  };
  return map[mm] ?? mm;
}

function icon(kind: "games" | "days" | "avg") {
  const common = { width: 18, height: 18, fill: "none", stroke: "rgba(255,255,255,0.9)", strokeWidth: 2 };
  if (kind === "games") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M4 7h16M7 4v6M17 4v6" />
        <path d="M6 11h12v9H6z" />
      </svg>
    );
  }
  if (kind === "days") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M7 3v3M17 3v3" />
        <path d="M4 7h16v14H4z" />
        <path d="M8 11h3M13 11h3M8 15h3M13 15h3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M4 18V6" />
      <path d="M4 18h16" />
      <path d="M7 15l3-4 3 2 4-6" />
    </svg>
  );
}

export class SlideOverview extends Visualization {
  readonly id = "overview";
  readonly title = "Overview";
  readonly order = 1;

  render(ctx: VisualizationContext) {
    const { meta, timeline } = ctx.wrapped;

    const chartData = timeline.gamesPerMonth.map((m) => ({
      label: monthLabel(m.month),
      value: m.games,
    }));

    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Header */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 0.6, textTransform: "uppercase" }}>
            Chess Wrapped
          </div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <div style={{ fontSize: 22, fontWeight: 820, letterSpacing: -0.6 }}>
              {meta.username}
            </div>
            <div style={{ fontSize: 14, opacity: 0.75 }}>{meta.year}</div>
          </div>

          <div style={{ fontSize: 12, opacity: 0.65 }}>
            Your year in one glance — volume + consistency.
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <StatCard
            label="Total games"
            value={meta.totals.totalGames}
            icon={icon("games")}
            hint="All bullet / blitz / rapid"
          />
          <StatCard
            label="Active days"
            value={meta.totals.activeDays}
            icon={icon("days")}
            hint="Days with at least one game"
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <StatCard
              label="Avg games per active day"
              value={meta.totals.avgGamesPerActiveDay}
              decimals={2}
              icon={icon("avg")}
              hint="On days you played"
            />
          </div>
        </div>

        {/* Chart */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 13, fontWeight: 720, marginBottom: 8, letterSpacing: -0.2 }}>
            Games per month
          </div>

          <BarChart
            data={chartData}
            yLabel="Monthly activity"
            valueFormatter={(v) => v.toLocaleString()}
            height={220}
          />

          <div style={{ marginTop: 10, fontSize: 12, opacity: 0.65 }}>
            Tip: hover bars to inspect each month.
          </div>
        </div>
      </div>
    );
  }
}
