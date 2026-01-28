export type DeckTheme =
  | "intro"
  | "grind"
  | "formats"
  | "habits"
  | "results"
  | "rating"
  | "highlights"
  | "accuracy"
  | "openings"
  | "outro";

export type HeroSpec = {
  icon: string; // ex: "chess", "bolt", "clock", "trophy" (mapped later to svg)
  title: string;
  subtitle?: string;
  enterAnim?: "zoomIn" | "fadeIn";
};

export type StatFormat = "int" | "float2" | "percent1" | "duration";

export type MainStatSpec = {
  label: string;
  subtitle?: string;
  value: number;
  format: StatFormat;
  animation?: "countUp";
};

export type TextBlock = {
  type: "text";
  text: string;
  animation?: "fadeIn";
};

export type ChipsBlock = {
  type: "chips";
  title?: string;
  items: Array<{ label: string; value: string }>;
  animation?: "fadeIn";
};

export type BarSparkVisual = {
  type: "barSpark";
  title?: string;
  xLabel?: string;
  yLabel?: string;
  data: Array<{ label: string; value: number }>;
  animation?: "fadeIn";
};

export type DonutVisual = {
  type: "donut";
  title?: string;
  data: Array<{ label: string; value: number }>;
  animation?: "fadeIn";
};

export type HistogramVisual = {
  type: "histogram";
  title?: string;
  data: Array<{ label: string; value: number }>;
  animation?: "fadeIn";
};

export type BoardVisual = {
  type: "board";
  title?: string;
  fen: string;
  link?: string;
  animation?: "fadeIn";
};

export type LinkBlock = {
  type: "link";
  label: string;
  href: string;
  animation?: "fadeIn";
};

export type VisualSpec =
  | BarSparkVisual
  | DonutVisual
  | HistogramVisual
  | BoardVisual;

export type SlideTransition = {
  type: "transition";
  id: string;
  theme: DeckTheme;
  hero: HeroSpec;
};

export type SlideContent = {
  type: "content";
  id: string;
  theme: DeckTheme;
  hero: HeroSpec;
  mainStat?: MainStatSpec;
  blocks?: Array<TextBlock | ChipsBlock | LinkBlock>;
  visual?: VisualSpec;
};

export type SlideSpec = SlideTransition | SlideContent;

export type WrappedDeck = {
  meta: {
    username: string;
    year: number;
    generatedAt: string;
  };
  slides: SlideSpec[];
};
