import type { ReactNode } from "react";
import type { VisualizationContext } from "./types";

/**
 * 1 Visualization = 1 slide (1 screen).
 * Subclasses assemble components/charts to fit within a single screen.
 */
export abstract class Visualization {
  abstract readonly id: string;
  abstract readonly title: string;
  abstract readonly order: number;

  /**
   * Render the slide content.
   * Keep the layout self-contained (no overflow in final UI later).
   */
  abstract render(ctx: VisualizationContext): ReactNode;
}
