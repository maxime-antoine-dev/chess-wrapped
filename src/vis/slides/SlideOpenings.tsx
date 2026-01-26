import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideOpenings extends Visualization {
  readonly id = "openings";
  readonly title = "Openings";
  readonly order = 8;

  render(ctx: VisualizationContext) {
    const { openings } = ctx.wrapped;
    return (
      <div>
        <h3>Openings</h3>

        <h4>Top by count (overall)</h4>
        <pre>{JSON.stringify(openings.topByCountOverall, null, 2)}</pre>

        <h4>Top 5 histogram (raw)</h4>
        <pre>{JSON.stringify(openings.top5OverallHistogram, null, 2)}</pre>

        <h4>Best by win rate</h4>
        <pre>{JSON.stringify(openings.bestByWinRate, null, 2)}</pre>
      </div>
    );
  }
}
