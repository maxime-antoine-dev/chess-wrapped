import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideFormats extends Visualization {
  readonly id = "formats";
  readonly title = "Formats";
  readonly order = 2;

  render(ctx: VisualizationContext) {
    const { formats } = ctx.wrapped;
    return (
      <div>
        <h3>Formats</h3>
        <div>Favorite time class: {formats.favoriteTimeClass ?? "N/A"}</div>
        <h4>Time class counts (raw)</h4>
        <pre>{JSON.stringify(formats.timeClassCounts, null, 2)}</pre>
      </div>
    );
  }
}
