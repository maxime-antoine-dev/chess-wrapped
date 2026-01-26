import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideRatingJourney extends Visualization {
  readonly id = "rating-journey";
  readonly title = "Rating Journey";
  readonly order = 5;

  render(ctx: VisualizationContext) {
    const { timeline } = ctx.wrapped;
    return (
      <div>
        <h3>Rating journey (monthly avg)</h3>
        <pre>{JSON.stringify(timeline.ratingMonthlyAvg, null, 2)}</pre>
      </div>
    );
  }
}
