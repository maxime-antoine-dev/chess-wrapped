type TimeClass = "bullet" | "blitz" | "rapid";

type WDL = { win: number; loss: number; draw: number };
type TerminationCounts = Record<string, number>;

type TopWinEntry = {
  opponentUsername: string;
  opponentRating: number;
  yourRating: number;
  diff: number; // opponent - you
  timeClass: TimeClass;
  endTime: number;
  url: string;
  fen?: string;
  ecoUrl?: string;
};

type PeakEntry = {
  rating: number;
  timeClass: TimeClass;
  endTime: number;
  url: string;
  fen?: string;
  ecoUrl?: string;
};

type AccuracyBestGame = {
  accuracy: number;
  timeClass: TimeClass;
  endTime: number;
  url: string;
  fen?: string;
  ecoUrl?: string;
  opponentUsername: string;
  opponentRating: number;
  yourColor: "white" | "black";
};

type OpeningAgg = {
  ecoUrl: string;
  count: number;
  wins: number;
  losses: number;
  draws: number;
  opponentRatingSum: number;
};

type RatingMonthlyAgg = {
  sum: number;
  count: number;
};

type Accumulator = {
  username: string;
  year: number;

  totalGames: number;
  gamesPerMonth: number[]; // len 12

  // active days
  activeDays: Set<string>; // YYYY-MM-DD local
  // habits
  gamesByHour: number[]; // 24
  gamesByWeekdayMon0: number[]; // 7 (Mon..Sun)

  // time classes
  timeClassCounts: Record<TimeClass, number>;
  wdlOverall: WDL;
  wdlByTimeClass: Record<TimeClass, WDL>;
  wdlByColor: { white: WDL; black: WDL };

  terminations: TerminationCounts;

  // rating chart (monthly avg rating per timeclass)
  ratingMonthly: Record<TimeClass, RatingMonthlyAgg[]>; // [12]

  // peak rating
  peak: PeakEntry | null;

  // upset: max(opponent - you) among your wins
  maxUpsetWin: TopWinEntry | null;

  // top N strongest opponents you beat (by opponent rating)
  topStrongestWins: TopWinEntry[]; // keep sorted desc by opponentRating, max N

  // accuracy
  accuracyCount: number;
  accuracySum: number;
  accuracyMax: number;
  accuracyHistogram: number[]; // bins (0..100 step 5 => 21 bins)
  bestAccuracyWin: AccuracyBestGame | null;

  // openings
  openingsOverall: Map<string, OpeningAgg>; // ecoUrl -> agg
  openingsWhite: Map<string, OpeningAgg>;
  openingsBlack: Map<string, OpeningAgg>;

  // seconds spent playing
  secondsPlayed: number;
  secondsPlayedByTimeClass: Record<TimeClass, number>;
};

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
    ratingMonthlyAvg: Record<
      TimeClass,
      { month: string; avgRating: number | null }[]
    >;
  };

  formats: {
    timeClassCounts: Record<TimeClass, number>;
    favoriteTimeClass: TimeClass | null;
  };

  habits: {
    gamesByHourLocal: { hour: number; games: number }[];
    gamesByWeekdayMon0: { weekday: number; games: number }[]; // 0=Mon..6=Sun
  };

  results: {
    overall: { wdl: WDL; winRate: number | null };
    byTimeClass: Record<
      TimeClass,
      { wdl: WDL; winRate: number | null; games: number }
    >;
    byColor: {
      white: { wdl: WDL; winRate: number | null };
      black: { wdl: WDL; winRate: number | null };
    };
    terminations: { type: string; count: number }[];
  };

  highlights: {
    peakRating: PeakEntry | null;
    biggestUpsetWin: TopWinEntry | null;
    topStrongestWins: TopWinEntry[];
  };

  accuracy: {
    gamesWithAccuracy: number;
    avgAccuracy: number | null;
    maxAccuracy: number | null;
    histogram: { binStart: number; binEnd: number; games: number }[];
    bestAccuracyWin: AccuracyBestGame | null;
  };

  openings: {
    topByCountOverall: { ecoUrl: string; count: number }[];
    topByCountWhite: { ecoUrl: string; count: number }[];
    topByCountBlack: { ecoUrl: string; count: number }[];

    top5OverallHistogram: { ecoUrl: string; games: number }[];

    bestByWinRate: {
      ecoUrl: string;
      games: number;
      winRate: number;
      avgOpponentRating: number | null;
    } | null;
  };
};

const TIME_CLASSES: TimeClass[] = ["bullet", "blitz", "rapid"];

function emptyWDL(): WDL {
  return { win: 0, loss: 0, draw: 0 };
}

function addWDL(target: WDL, result: "win" | "loss" | "draw") {
  target[result] += 1;
}

function winRate(wdl: WDL): number | null {
  const total = wdl.win + wdl.loss + wdl.draw;
  if (total === 0) return null;
  return wdl.win / total;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Extracts PGN tags like [StartTime "15:11:36"] from the PGN header.
 */
function parsePgnTags(pgn?: string): Record<string, string> {
  if (!pgn) return {};
  const tags: Record<string, string> = {};
  // Only parse header lines: stop when empty line appears
  const header = pgn.split("\n\n")[0] ?? "";
  const re = /^\[(\w+)\s+"([^"]*)"\]\s*$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(header))) {
    tags[m[1]] = m[2];
  }
  return tags;
}

/**
 * Duration:
 * Prefer UTCDate+StartTime and EndDate+EndTime tags (in UTC).
 * Fallback: try end_time - (TimeControl base seconds) as a weak lower bound.
 */
function computeDurationSeconds(game: any): number {
  const tags = parsePgnTags(game?.pgn);
  const utcDate = tags["UTCDate"]; // YYYY.MM.DD
  const startTime = tags["StartTime"]; // HH:MM:SS
  const endDate = tags["EndDate"]; // YYYY.MM.DD
  const endTime = tags["EndTime"]; // HH:MM:SS

  const toIso = (d: string, t: string) => {
    // PGN uses YYYY.MM.DD
    const [Y, M, D] = d.split(".").map((x) => parseInt(x, 10));
    // make ISO in UTC
    return `${String(Y).padStart(4, "0")}-${String(M).padStart(
      2,
      "0"
    )}-${String(D).padStart(2, "0")}T${t}Z`;
  };

  try {
    if (utcDate && startTime && endDate && endTime) {
      const startMs = Date.parse(toIso(utcDate, startTime));
      const endMs = Date.parse(toIso(endDate, endTime));
      if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        return Math.floor((endMs - startMs) / 1000);
      }
    }
  } catch {
    // ignore
  }

  // fallback: base time_control
  const tc = String(game?.time_control ?? "");
  const baseStr = tc.split("+")[0];
  const base = parseInt(baseStr, 10);
  if (Number.isFinite(base) && base > 0) {
    // treat as a conservative lower bound
    return base;
  }
  return 0;
}

function normalizeTermination(game: any, yourUsername: string): string {
  const raw: string = String(game?.white?.result ?? "") + "|" + String(game?.black?.result ?? "");
  // Prefer your result if possible
  const youAreWhite =
    String(game?.white?.username ?? "").toLowerCase() === yourUsername.toLowerCase();
  const yourResult = youAreWhite ? String(game?.white?.result ?? "") : String(game?.black?.result ?? "");

  // Common categories
  if (yourResult === "win") return "win";
  if (yourResult === "checkmated") return "checkmated";
  if (yourResult === "timeout") return "timeout";
  if (yourResult === "resigned") return "resigned";
  if (yourResult === "stalemate") return "stalemate";
  if (yourResult === "agreed") return "agreed";
  if (yourResult === "repetition") return "repetition";
  if (yourResult === "insufficient") return "insufficient";
  if (yourResult === "abandoned") return "abandoned";
  if (yourResult === "timevsinsufficient") return "timevsinsufficient";

  // Fallback on termination string if present
  const term = String(game?.termination ?? "").toLowerCase();
  if (term.includes("checkmate")) return "checkmate";
  if (term.includes("resign")) return "resignation";
  if (term.includes("time")) return "timeout";
  return raw || "other";
}

function getYourSide(game: any, username: string): "white" | "black" | null {
  const w = String(game?.white?.username ?? "").toLowerCase();
  const b = String(game?.black?.username ?? "").toLowerCase();
  const u = username.toLowerCase();
  if (w === u) return "white";
  if (b === u) return "black";
  return null;
}

function mapResultToWDL(yourResult: string): "win" | "loss" | "draw" {
  // Chess.com result strings: win, checkmated, resigned, timeout, stalemate, agreed, repetition, insufficient, abandoned...
  if (yourResult === "win") return "win";
  if (yourResult === "stalemate") return "draw";
  if (yourResult === "agreed") return "draw";
  if (yourResult === "repetition") return "draw";
  if (yourResult === "insufficient") return "draw";
  // everything else -> loss
  return "loss";
}

function getGameMonthIndexLocal(endTimeSec: number): number {
  const d = new Date(endTimeSec * 1000);
  return d.getMonth(); // 0..11 in local timezone
}

function getLocalDayKey(endTimeSec: number): string {
  const d = new Date(endTimeSec * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getWeekdayMon0(endTimeSec: number): number {
  // JS: 0=Sun..6=Sat -> convert to Mon=0..Sun=6
  const js = new Date(endTimeSec * 1000).getDay();
  return (js + 6) % 7;
}

function getLocalHour(endTimeSec: number): number {
  return new Date(endTimeSec * 1000).getHours();
}

function getTimeClass(game: any): TimeClass | null {
  const tc = String(game?.time_class ?? "").toLowerCase();
  if (tc === "bullet" || tc === "blitz" || tc === "rapid") return tc;
  return null;
}

function pushTopN<T>(arr: T[], item: T, max: number, cmpDesc: (a: T, b: T) => number) {
  arr.push(item);
  arr.sort(cmpDesc);
  if (arr.length > max) arr.length = max;
}

function openingAggGet(map: Map<string, OpeningAgg>, ecoUrl: string): OpeningAgg {
  const existing = map.get(ecoUrl);
  if (existing) return existing;
  const next: OpeningAgg = {
    ecoUrl,
    count: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    opponentRatingSum: 0,
  };
  map.set(ecoUrl, next);
  return next;
}

function accuracyToBinIndex(acc: number): number {
  // bins 0-5, 5-10, ... 95-100 (21 bins)
  const cl = clamp(acc, 0, 100);
  const idx = Math.floor(cl / 5);
  return clamp(idx, 0, 20);
}

export function createAccumulator(username: string, year: number): Accumulator {
  const mkMonthly = (): RatingMonthlyAgg[] =>
    Array.from({ length: 12 }, () => ({ sum: 0, count: 0 }));

  return {
    username,
    year,

    totalGames: 0,
    gamesPerMonth: Array(12).fill(0),

    activeDays: new Set<string>(),
    gamesByHour: Array(24).fill(0),
    gamesByWeekdayMon0: Array(7).fill(0),

    timeClassCounts: { bullet: 0, blitz: 0, rapid: 0 },
    wdlOverall: emptyWDL(),
    wdlByTimeClass: { bullet: emptyWDL(), blitz: emptyWDL(), rapid: emptyWDL() },
    wdlByColor: { white: emptyWDL(), black: emptyWDL() },

    terminations: {},

    ratingMonthly: {
      bullet: mkMonthly(),
      blitz: mkMonthly(),
      rapid: mkMonthly(),
    },

    peak: null,
    maxUpsetWin: null,
    topStrongestWins: [],

    accuracyCount: 0,
    accuracySum: 0,
    accuracyMax: -Infinity,
    accuracyHistogram: Array(21).fill(0),
    bestAccuracyWin: null,

    openingsOverall: new Map(),
    openingsWhite: new Map(),
    openingsBlack: new Map(),

    secondsPlayed: 0,
    secondsPlayedByTimeClass: { bullet: 0, blitz: 0, rapid: 0 },
  };
}

/**
 * Single-pass per game: updates all aggregates without recomputing.
 */
export function processGame(acc: Accumulator, game: any) {
  const timeClass = getTimeClass(game);
  if (!timeClass) return; // ignore non bullet/blitz/rapid

  const endTime: number = Number(game?.end_time ?? 0);
  if (!Number.isFinite(endTime) || endTime <= 0) return;

  const yourSide = getYourSide(game, acc.username);
  if (!yourSide) return; // safety: skip if username not found in this game

  const oppSide = yourSide === "white" ? "black" : "white";
  const yourObj = yourSide === "white" ? game.white : game.black;
  const oppObj = oppSide === "white" ? game.white : game.black;

  const yourRating = Number(yourObj?.rating ?? NaN);
  const oppRating = Number(oppObj?.rating ?? NaN);

  const yourResultStr = String(yourObj?.result ?? "");
  const wdlRes = mapResultToWDL(yourResultStr);

  // totals + month
  acc.totalGames += 1;
  const monthIdx = getGameMonthIndexLocal(endTime);
  acc.gamesPerMonth[monthIdx] += 1;

  // active days + habits
  acc.activeDays.add(getLocalDayKey(endTime));
  acc.gamesByHour[getLocalHour(endTime)] += 1;
  acc.gamesByWeekdayMon0[getWeekdayMon0(endTime)] += 1;

  // time class counts
  acc.timeClassCounts[timeClass] += 1;

  // WDL
  addWDL(acc.wdlOverall, wdlRes);
  addWDL(acc.wdlByTimeClass[timeClass], wdlRes);
  addWDL(acc.wdlByColor[yourSide], wdlRes);

  // terminations
  const termKey = normalizeTermination(game, acc.username);
  acc.terminations[termKey] = (acc.terminations[termKey] ?? 0) + 1;

  // rating monthly (avg rating across games in that month)
  if (Number.isFinite(yourRating)) {
    const cell = acc.ratingMonthly[timeClass][monthIdx];
    cell.sum += yourRating;
    cell.count += 1;

    // peak rating
    if (!acc.peak || yourRating > acc.peak.rating) {
      acc.peak = {
        rating: yourRating,
        timeClass,
        endTime,
        url: String(game?.url ?? ""),
        fen: game?.fen,
        ecoUrl: game?.eco,
      };
    }
  }

  // duration / seconds played
  const dur = computeDurationSeconds(game);
  if (dur > 0) {
    acc.secondsPlayed += dur;
    acc.secondsPlayedByTimeClass[timeClass] += dur;
  }

  // openings
  const ecoUrl = typeof game?.eco === "string" ? game.eco : null;
  if (ecoUrl) {
    const overall = openingAggGet(acc.openingsOverall, ecoUrl);
    overall.count += 1;
    overall.opponentRatingSum += Number.isFinite(oppRating) ? oppRating : 0;
    if (wdlRes === "win") overall.wins += 1;
    else if (wdlRes === "loss") overall.losses += 1;
    else overall.draws += 1;

    const perColorMap = yourSide === "white" ? acc.openingsWhite : acc.openingsBlack;
    const oc = openingAggGet(perColorMap, ecoUrl);
    oc.count += 1;
    oc.opponentRatingSum += Number.isFinite(oppRating) ? oppRating : 0;
    if (wdlRes === "win") oc.wins += 1;
    else if (wdlRes === "loss") oc.losses += 1;
    else oc.draws += 1;
  }

  // accuracy (if available)
  const accObj = game?.accuracies;
  const yourAcc =
    yourSide === "white"
      ? Number(accObj?.white ?? NaN)
      : Number(accObj?.black ?? NaN);

  if (Number.isFinite(yourAcc)) {
    acc.accuracyCount += 1;
    acc.accuracySum += yourAcc;
    acc.accuracyMax = Math.max(acc.accuracyMax, yourAcc);
    acc.accuracyHistogram[accuracyToBinIndex(yourAcc)] += 1;

    // best accuracy win
    if (wdlRes === "win") {
      if (!acc.bestAccuracyWin || yourAcc > acc.bestAccuracyWin.accuracy) {
        acc.bestAccuracyWin = {
          accuracy: yourAcc,
          timeClass,
          endTime,
          url: String(game?.url ?? ""),
          fen: game?.fen,
          ecoUrl: game?.eco,
          opponentUsername: String(oppObj?.username ?? ""),
          opponentRating: Number.isFinite(oppRating) ? oppRating : -1,
          yourColor: yourSide,
        };
      }
    }
  }

  // wins-only: upset + strongest wins
  if (wdlRes === "win" && Number.isFinite(oppRating) && Number.isFinite(yourRating)) {
    const diff = oppRating - yourRating;

    // biggest upset (max diff)
    if (!acc.maxUpsetWin || diff > acc.maxUpsetWin.diff) {
      acc.maxUpsetWin = {
        opponentUsername: String(oppObj?.username ?? ""),
        opponentRating: oppRating,
        yourRating,
        diff,
        timeClass,
        endTime,
        url: String(game?.url ?? ""),
        fen: game?.fen,
        ecoUrl: game?.eco,
      };
    }

    // top strongest opponents you beat (by opponent rating)
    pushTopN(
      acc.topStrongestWins,
      {
        opponentUsername: String(oppObj?.username ?? ""),
        opponentRating: oppRating,
        yourRating,
        diff,
        timeClass,
        endTime,
        url: String(game?.url ?? ""),
        fen: game?.fen,
        ecoUrl: game?.eco,
      },
      10,
      (a, b) => b.opponentRating - a.opponentRating
    );
  }
}

function mapToTopByCount(map: Map<string, OpeningAgg>, n: number) {
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, n)
    .map((x) => ({ ecoUrl: x.ecoUrl, count: x.count }));
}

function bestOpeningByWinRate(
  map: Map<string, OpeningAgg>,
  minGames: number
): {
  ecoUrl: string;
  games: number;
  winRate: number;
  avgOpponentRating: number | null;
} | null {
  let best: {
    ecoUrl: string;
    games: number;
    winRate: number;
    avgOpponentRating: number | null;
  } | null = null;

  for (const o of map.values()) {
    const games = o.count;
    if (games < minGames) continue;
    const wr = o.wins / games;
    const avgOpp = games > 0 ? o.opponentRatingSum / games : null;

    if (!best) {
      best = { ecoUrl: o.ecoUrl, games, winRate: wr, avgOpponentRating: avgOpp };
      continue;
    }

    // primary: higher win rate
    if (wr > best.winRate) {
      best = { ecoUrl: o.ecoUrl, games, winRate: wr, avgOpponentRating: avgOpp };
      continue;
    }
    // tiebreak: more games
    if (wr === best.winRate && games > best.games) {
      best = { ecoUrl: o.ecoUrl, games, winRate: wr, avgOpponentRating: avgOpp };
      continue;
    }
  }

  return best;
}

export function finalizeWrapped(acc: Accumulator): WrappedResult {
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

  const favoriteTimeClass: TimeClass | null = (() => {
    let best: TimeClass | null = null;
    let bestCount = -1;
    for (const tc of TIME_CLASSES) {
      if (acc.timeClassCounts[tc] > bestCount) {
        bestCount = acc.timeClassCounts[tc];
        best = tc;
      }
    }
    return bestCount > 0 ? best : null;
  })();

  const accuracyAvg =
    acc.accuracyCount > 0 ? acc.accuracySum / acc.accuracyCount : null;
  const accuracyMax =
    acc.accuracyCount > 0 ? acc.accuracyMax : null;

  const avgGamesPerActiveDay =
    acc.activeDays.size > 0 ? acc.totalGames / acc.activeDays.size : 0;

  const terminationsArr = Object.entries(acc.terminations)
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => ({ type, count }));

  const accuracyHistogram = acc.accuracyHistogram.map((count, idx) => {
    const binStart = idx * 5;
    const binEnd = idx === 20 ? 100 : binStart + 5;
    return { binStart, binEnd, games: count };
  });

  const ratingMonthlyAvg: WrappedResult["timeline"]["ratingMonthlyAvg"] = {
    bullet: [],
    blitz: [],
    rapid: [],
  };

  for (const tc of TIME_CLASSES) {
    for (let i = 0; i < 12; i++) {
      const cell = acc.ratingMonthly[tc][i];
      ratingMonthlyAvg[tc].push({
        month: months[i],
        avgRating: cell.count > 0 ? cell.sum / cell.count : null,
      });
    }
  }

  const topByCountOverall = mapToTopByCount(acc.openingsOverall, 10);
  const topByCountWhite = mapToTopByCount(acc.openingsWhite, 10);
  const topByCountBlack = mapToTopByCount(acc.openingsBlack, 10);

  const top5OverallHistogram = mapToTopByCount(acc.openingsOverall, 5).map((x) => ({
    ecoUrl: x.ecoUrl,
    games: x.count,
  }));

  const bestByWinRate = bestOpeningByWinRate(acc.openingsOverall, 10);

  const byTimeClass = {
    bullet: {
      wdl: acc.wdlByTimeClass.bullet,
      winRate: winRate(acc.wdlByTimeClass.bullet),
      games: acc.timeClassCounts.bullet,
    },
    blitz: {
      wdl: acc.wdlByTimeClass.blitz,
      winRate: winRate(acc.wdlByTimeClass.blitz),
      games: acc.timeClassCounts.blitz,
    },
    rapid: {
      wdl: acc.wdlByTimeClass.rapid,
      winRate: winRate(acc.wdlByTimeClass.rapid),
      games: acc.timeClassCounts.rapid,
    },
  };

  return {
    meta: {
      username: acc.username,
      year: acc.year,
      generatedAt: new Date().toISOString(),
      totals: {
        totalGames: acc.totalGames,
        activeDays: acc.activeDays.size,
        avgGamesPerActiveDay,
        secondsPlayed: acc.secondsPlayed,
        secondsPlayedByTimeClass: acc.secondsPlayedByTimeClass,
        gamesWithAccuracy: acc.accuracyCount,
        accuracyAvg,
        accuracyMax,
      },
    },

    timeline: {
      gamesPerMonth: acc.gamesPerMonth.map((g, i) => ({ month: months[i], games: g })),
      ratingMonthlyAvg,
    },

    formats: {
      timeClassCounts: acc.timeClassCounts,
      favoriteTimeClass,
    },

    habits: {
      gamesByHourLocal: acc.gamesByHour.map((g, hour) => ({ hour, games: g })),
      gamesByWeekdayMon0: acc.gamesByWeekdayMon0.map((g, weekday) => ({
        weekday,
        games: g,
      })),
    },

    results: {
      overall: { wdl: acc.wdlOverall, winRate: winRate(acc.wdlOverall) },
      byTimeClass,
      byColor: {
        white: { wdl: acc.wdlByColor.white, winRate: winRate(acc.wdlByColor.white) },
        black: { wdl: acc.wdlByColor.black, winRate: winRate(acc.wdlByColor.black) },
      },
      terminations: terminationsArr,
    },

    highlights: {
      peakRating: acc.peak,
      biggestUpsetWin: acc.maxUpsetWin,
      topStrongestWins: acc.topStrongestWins,
    },

    accuracy: {
      gamesWithAccuracy: acc.accuracyCount,
      avgAccuracy: accuracyAvg,
      maxAccuracy: accuracyMax,
      histogram: accuracyHistogram,
      bestAccuracyWin: acc.bestAccuracyWin,
    },

    openings: {
      topByCountOverall,
      topByCountWhite,
      topByCountBlack,
      top5OverallHistogram,
      bestByWinRate,
    },
  };
}

/**
 * Batch processing to keep UI responsive and to update progress.
 */
export async function processGamesInBatches(opts: {
  acc: Accumulator;
  games: any[];
  batchSize?: number;
  onBatchProgress?: (done: number, total: number) => void;
}) {
  const { acc, games, batchSize = 200, onBatchProgress } = opts;
  const total = games.length;
  let done = 0;

  while (done < total) {
    const end = Math.min(total, done + batchSize);
    for (let i = done; i < end; i++) processGame(acc, games[i]);
    done = end;
    onBatchProgress?.(done, total);
    // yield to UI thread
    await new Promise((r) => setTimeout(r, 0));
  }
}
