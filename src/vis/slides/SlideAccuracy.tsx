import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideAccuracy extends Visualization {
  readonly id = "accuracy";
  readonly title = "Accuracy";
  readonly order = 7;

  render(ctx: VisualizationContext) {
    const { accuracy } = ctx.wrapped;
    return (
      <div>
        <h3>Accuracy</h3>

        <div>Games with accuracy: {accuracy.gamesWithAccuracy}</div>
        <div>Avg accuracy: {accuracy.avgAccuracy ?? "N/A"}</div>
        <div>Max accuracy: {accuracy.maxAccuracy ?? "N/A"}</div>

        <h4>Histogram (raw)</h4>
        <pre>{JSON.stringify(accuracy.histogram, null, 2)}</pre>

        <h4>Best accuracy win</h4>
        <pre>{JSON.stringify(accuracy.bestAccuracyWin, null, 2)}</pre>
      </div>
    );
  }
}
