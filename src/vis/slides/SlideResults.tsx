import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideResults extends Visualization {
  readonly id = "results";
  readonly title = "Results";
  readonly order = 4;

  render(ctx: VisualizationContext) {
    const { results } = ctx.wrapped;
    return (
      <div>
        <h3>Results</h3>

        <h4>Overall</h4>
        <pre>{JSON.stringify(results.overall, null, 2)}</pre>

        <h4>By time class</h4>
        <pre>{JSON.stringify(results.byTimeClass, null, 2)}</pre>

        <h4>By color</h4>
        <pre>{JSON.stringify(results.byColor, null, 2)}</pre>

        <h4>Terminations</h4>
        <pre>{JSON.stringify(results.terminations, null, 2)}</pre>
      </div>
    );
  }
}
