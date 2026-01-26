import { PillTag } from "../../components/PillTag";
import { HourlyHistogram } from "../../components/charts/HourlyHistogram";
import { WeekdayBars } from "../../components/charts/WeekDayBarChart";
import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

function computePersona(hours: Array<{ hour: number; games: number }>) {
  // buckets: night(0-5), morning(6-11), afternoon(12-17), evening(18-23)
  const b = { night: 0, morning: 0, afternoon: 0, evening: 0 };
  for (const h of hours) {
    const hr = h.hour;
    if (hr >= 0 && hr <= 5) b.night += h.games;
    else if (hr >= 6 && hr <= 11) b.morning += h.games;
    else if (hr >= 12 && hr <= 17) b.afternoon += h.games;
    else b.evening += h.games;
  }
  const entries = Object.entries(b).sort((a, b) => b[1] - a[1]);
  const top = entries[0]?.[0] as keyof typeof b;

  if (!top) return { label: "Balanced schedule", tone: "neutral" as const };

  if (top === "night") return { label: "Night grinder", tone: "strong" as const };
  if (top === "morning") return { label: "Morning grinder", tone: "strong" as const };
  if (top === "afternoon") return { label: "Afternoon player", tone: "strong" as const };
  return { label: "Evening player", tone: "strong" as const };
}

function computeWeekendTag(days: Array<{ weekday: number; games: number }>) {
  // weekend: Sat(5) + Sun(6)
  const map = new Map(days.map((d) => [d.weekday, d.games]));
  const sat = map.get(5) ?? 0;
  const sun = map.get(6) ?? 0;
  const weekend = sat + sun;

  const total = days.reduce((s, d) => s + d.games, 0);
  const pct = total > 0 ? weekend / total : 0;

  if (pct >= 0.42) return { label: "Weekend warrior", tone: "strong" as const };
  if (pct <= 0.22) return { label: "Weekday regular", tone: "neutral" as const };
  return { label: "Mixed week", tone: "neutral" as const };
}

export class SlideHabits extends Visualization {
  readonly id = "habits";
  readonly title = "Habits";
  readonly order = 3;

  render(ctx: VisualizationContext) {
    const { meta, habits } = ctx.wrapped;

    const persona = computePersona(habits.gamesByHourLocal);
    const weekend = computeWeekendTag(habits.gamesByWeekdayMon0);

    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Header */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 0.6, textTransform: "uppercase" }}>
            Habits
          </div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <div style={{ fontSize: 22, fontWeight: 820, letterSpacing: -0.6 }}>
              When you play
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              {meta.username} • {meta.year}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
            <PillTag label={persona.label} tone={persona.tone} />
            <PillTag label={weekend.label} tone={weekend.tone} />
          </div>
        </div>

        {/* Charts */}
        <HourlyHistogram data={habits.gamesByHourLocal} title="Games by hour (local)" height={210} />
        <WeekdayBars data={habits.gamesByWeekdayMon0} title="Games by weekday" height={165} />

        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>
          Hover bars to inspect details.
        </div>
      </div>
    );
  }
}
