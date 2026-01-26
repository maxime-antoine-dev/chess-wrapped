import { SlideAccuracy } from "./slides/SlideAccuracy";
import { SlideFormats } from "./slides/SlideFormats";
import { SlideHabits } from "./slides/SlideHabits";
import { SlideHighlights } from "./slides/SlideHighlights";
import { SlideOpenings } from "./slides/SlideOpenings";
import { SlideOverview } from "./slides/SlideOverview";
import { SlideRatingJourney } from "./slides/SlideRatingJourney";
import { SlideResults } from "./slides/SlideResults";
import type { Visualization } from "./Visualization";

export type VisualizationRegistry = {
  getAll(): Visualization[];
  get(id: string): Visualization | undefined;
};

export function createVisualizationRegistry(): VisualizationRegistry {
  const slides: Visualization[] = [
    new SlideOverview(),
    new SlideFormats(),
    new SlideHabits(),
    new SlideResults(),
    new SlideRatingJourney(),
    new SlideHighlights(),
    new SlideAccuracy,
    new SlideOpenings(),
  ].sort((a, b) => a.order - b.order);

  const byId = new Map(slides.map((s) => [s.id, s]));

  return {
    getAll: () => slides,
    get: (id: string) => byId.get(id),
  };
}
