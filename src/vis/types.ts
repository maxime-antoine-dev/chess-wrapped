export type TimeClass = "bullet" | "blitz" | "rapid";

export type WDL = { win: number; loss: number; draw: number };

export type WrappedResult = {
  meta: {
    username: string;
    year: number;
    generatedAt: string;
    totals: {
      totalGames: number;
      activeDays: number;
      avgGamesPerActiveDay: number;
      secondsPlayed: number;
      secondsPlayedByTimeClass: Record<TimeClass, number>;
      gamesWithAccuracy: number;
      accuracyAvg: number | null;
      accuracyMax: number | null;
    };
  };

  timeline: {
    gamesPerMonth: { month: string; games: number }[];
    ratingMonthlyAvg: Record<TimeClass, { month: string; avgRating: number | null }[]>;
  };

  formats: {
    timeClassCounts: Record<TimeClass, number>;
    favoriteTimeClass: TimeClass | null;
  };

  habits: {
    gamesByHourLocal: { hour: number; games: number }[];
    gamesByWeekdayMon0: { weekday: number; games: number }[];
  };

  results: {
    overall: { wdl: WDL; winRate: number | null };
    byTimeClass: Record<TimeClass, { wdl: WDL; winRate: number | null; games: number }>;
    byColor: {
      white: { wdl: WDL; winRate: number | null };
      black: { wdl: WDL; winRate: number | null };
    };
    terminations: { type: string; count: number }[];
  };

  highlights: {
    peakRating: {
      rating: number;
      timeClass: TimeClass;
      endTime: number;
      url: string;
      fen?: string;
      ecoUrl?: string;
    } | null;

    biggestUpsetWin: {
      opponentUsername: string;
      opponentRating: number;
      yourRating: number;
      diff: number;
      timeClass: TimeClass;
      endTime: number;
      url: string;
      fen?: string;
      ecoUrl?: string;
    } | null;

    topStrongestWins: Array<{
      opponentUsername: string;
      opponentRating: number;
      yourRating: number;
      diff: number;
      timeClass: TimeClass;
      endTime: number;
      url: string;
      fen?: string;
      ecoUrl?: string;
    }>;
  };

  accuracy: {
    gamesWithAccuracy: number;
    avgAccuracy: number | null;
    maxAccuracy: number | null;
    histogram: Array<{ binStart: number; binEnd: number; games: number }>;
    bestAccuracyWin: {
      accuracy: number;
      timeClass: TimeClass;
      endTime: number;
      url: string;
      fen?: string;
      ecoUrl?: string;
      opponentUsername: string;
      opponentRating: number;
      yourColor: "white" | "black";
    } | null;
  };

  openings: {
    topByCountOverall: Array<{ ecoUrl: string; count: number }>;
    topByCountWhite: Array<{ ecoUrl: string; count: number }>;
    topByCountBlack: Array<{ ecoUrl: string; count: number }>;
    top5OverallHistogram: Array<{ ecoUrl: string; games: number }>;
    bestByWinRate: {
      ecoUrl: string;
      games: number;
      winRate: number;
      avgOpponentRating: number | null;
    } | null;
  };
};

export type VisualizationContext = {
  wrapped: WrappedResult;
};
