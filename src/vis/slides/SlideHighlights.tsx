import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideHighlights extends Visualization {
  readonly id = "highlights";
  readonly title = "Highlights";
  readonly order = 6;

  render(ctx: VisualizationContext) {
    const { highlights } = ctx.wrapped;
    return (
      <div>
        <h3>Highlights</h3>

        <h4>Peak rating</h4>
        <pre>{JSON.stringify(highlights.peakRating, null, 2)}</pre>

        <h4>Biggest upset win</h4>
        <pre>{JSON.stringify(highlights.biggestUpsetWin, null, 2)}</pre>

        <h4>Top strongest wins</h4>
        <pre>{JSON.stringify(highlights.topStrongestWins, null, 2)}</pre>
      </div>
    );
  }
}
