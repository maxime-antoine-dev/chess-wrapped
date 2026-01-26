import { Visualization } from "../Visualization";
import type { VisualizationContext } from "../types";

export class SlideHabits extends Visualization {
  readonly id = "habits";
  readonly title = "Habits";
  readonly order = 3;

  render(ctx: VisualizationContext) {
    const { habits } = ctx.wrapped;
    return (
      <div>
        <h3>Habits</h3>

        <h4>Games by local hour (raw)</h4>
        <pre>{JSON.stringify(habits.gamesByHourLocal, null, 2)}</pre>

        <h4>Games by weekday Mon0 (raw)</h4>
        <pre>{JSON.stringify(habits.gamesByWeekdayMon0, null, 2)}</pre>
      </div>
    );
  }
}
