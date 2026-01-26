import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideOverview extends Visualization {
  readonly id = "overview";
  readonly title = "Overview";
  readonly order = 1;

  render(ctx: VisualizationContext) {
    const { meta, timeline } = ctx.wrapped;
    return (
      <div>
        <h3>{meta.username} — {meta.year}</h3>
        <div>Total games: {meta.totals.totalGames}</div>
        <div>Active days: {meta.totals.activeDays}</div>
        <div>Avg games / active day: {meta.totals.avgGamesPerActiveDay}</div>

        <h4>Games per month (raw)</h4>
        <pre>{JSON.stringify(timeline.gamesPerMonth, null, 2)}</pre>
      </div>
    );
  }
}
