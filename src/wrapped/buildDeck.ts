import type { WrappedResult } from "./types";
import type { SlideSpec, WrappedDeck } from "./deckTypes";

const MONTH = {
  "01": "Jan", "02": "Feb", "03": "Mar", "04": "Apr",
  "05": "May", "06": "Jun", "07": "Jul", "08": "Aug",
  "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec",
} as const;

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function pct01ToPercent1(x: number | null | undefined) {
  const v = Number.isFinite(x as number) ? (x as number) : 0;
  return v * 100;
}

function secondsToHours(sec: number) {
  return sec / 3600;
}

function topBy<T>(arr: T[], score: (x: T) => number): T | null {
  let best: T | null = null;
  let bestS = -Infinity;
  for (const it of arr) {
    const s = score(it);
    if (s > bestS) {
      bestS = s;
      best = it;
    }
  }
  return best;
}

function push(slides: SlideSpec[], s: SlideSpec) {
  slides.push(s);
}

export function buildDeck(raw: WrappedResult): WrappedDeck {
  const { meta, timeline, formats, habits, results, highlights, accuracy, openings } = raw;

  const slides: SlideSpec[] = [];

  const totalGames = meta.totals.totalGames;
  const activeDays = meta.totals.activeDays;
  const avgPerActive = meta.totals.avgGamesPerActiveDay;

  const bestMonth = topBy(timeline.gamesPerMonth, (m) => m.games);
  const monthSpark = timeline.gamesPerMonth.map((m) => ({
    label: (MONTH as any)[m.month] ?? m.month,
    value: m.games,
  }));

  const favorite = formats.favoriteTimeClass;
  const donutFormats = [
    { label: "Bullet", value: formats.timeClassCounts.bullet },
    { label: "Blitz", value: formats.timeClassCounts.blitz },
    { label: "Rapid", value: formats.timeClassCounts.rapid },
  ];

  const peakHour = topBy(habits.gamesByHourLocal, (h) => h.games);
  const hourHist = habits.gamesByHourLocal.map((h) => ({
    label: String(h.hour).padStart(2, "0"),
    value: h.games,
  }));

  const peakWeekday = topBy(habits.gamesByWeekdayMon0, (d) => d.games);
  const weekdayBars = habits.gamesByWeekdayMon0.map((d) => ({
    label: WD[d.weekday] ?? String(d.weekday),
    value: d.games,
  }));

  const winRatePercent = pct01ToPercent1(results.overall.winRate);
  const whiteWinRate = pct01ToPercent1(results.byColor.white.winRate);
  const blackWinRate = pct01ToPercent1(results.byColor.black.winRate);

  const terminationTop = [...results.terminations].sort((a, b) => b.count - a.count).slice(0, 5);
  const termChips = terminationTop.map((t) => ({ label: t.type, value: t.count.toLocaleString() }));

  const peakRating = highlights.peakRating;
  const upset = highlights.biggestUpsetWin;

  const analyzed = accuracy.gamesWithAccuracy;
  const accAvg = accuracy.avgAccuracy ?? 0;
  const accMax = accuracy.maxAccuracy ?? 0;
  const accHist = accuracy.histogram.map((b) => ({
    label: `${b.binStart}-${b.binEnd}`,
    value: b.games,
  }));

  const bestAccWin = accuracy.bestAccuracyWin;

  const topOpening = openings.topByCountOverall[0];
  const top5Openings = openings.top5OverallHistogram.map((o) => ({
    label: o.ecoUrl.split("/openings/")[1]?.slice(0, 18) ?? "Opening",
    value: o.games,
  }));
  const bestOpening = openings.bestByWinRate;

  // INTRO
  push(slides, {
    type: "transition",
    id: "intro",
    theme: "intro",
    hero: {
      icon: "chess",
      title: `Chess Wrapped ${meta.year}`,
      subtitle: meta.username,
      enterAnim: "zoomIn",
    },
  });

  // THE GRIND
  push(slides, {
    type: "transition",
    id: "t.grind",
    theme: "grind",
    hero: { icon: "flame", title: "The Grind", subtitle: "How much you played", enterAnim: "zoomIn" },
  });

  push(slides, {
    type: "content",
    id: "grind.totalGames",
    theme: "grind",
    hero: { icon: "games", title: "Total games", subtitle: "Across all time controls", enterAnim: "zoomIn" },
    mainStat: { label: "Games played", value: totalGames, format: "int", animation: "countUp" },
    blocks: [{ type: "text", text: "That’s a lot of moves.", animation: "fadeIn" }],
  });

  push(slides, {
    type: "content",
    id: "grind.activeDays",
    theme: "grind",
    hero: { icon: "calendar", title: "Consistency", subtitle: "Days you showed up", enterAnim: "zoomIn" },
    mainStat: { label: "Active days", value: activeDays, format: "int", animation: "countUp" },
    blocks: [{ type: "text", text: "A day is active if you played at least one game.", animation: "fadeIn" }],
  });

  push(slides, {
    type: "content",
    id: "grind.avgPerActive",
    theme: "grind",
    hero: { icon: "spark", title: "Daily pace", subtitle: "On active days", enterAnim: "zoomIn" },
    mainStat: { label: "Games / active day", value: avgPerActive, format: "float2", animation: "countUp" },
  });

  push(slides, {
    type: "content",
    id: "grind.bestMonth",
    theme: "grind",
    hero: { icon: "chart", title: "Your biggest month", subtitle: "When you went hardest", enterAnim: "zoomIn" },
    mainStat: {
      label: bestMonth ? `${(MONTH as any)[bestMonth.month] ?? bestMonth.month}` : "Best month",
      value: bestMonth?.games ?? 0,
      format: "int",
      animation: "countUp",
    },
    visual: { type: "barSpark", title: "Games per month", data: monthSpark, animation: "fadeIn" },
  });

  // FORMATS
  push(slides, {
    type: "transition",
    id: "t.formats",
    theme: "formats",
    hero: { icon: "timer", title: "Your Time Controls", subtitle: "Bullet • Blitz • Rapid", enterAnim: "zoomIn" },
  });

  push(slides, {
    type: "content",
    id: "formats.favorite",
    theme: "formats",
    hero: { icon: "star", title: "Favorite format", subtitle: "Your comfort zone", enterAnim: "zoomIn" },
    mainStat: { label: "Most played", value: 0, format: "int", animation: "countUp" }, // value unused by renderer if you decide
    blocks: [{ type: "text", text: favorite ? `#1: ${favorite.toUpperCase()}` : "N/A", animation: "fadeIn" }],
    visual: { type: "donut", title: "Distribution", data: donutFormats, animation: "fadeIn" },
  });

  push(slides, {
    type: "content",
    id: "formats.blitz",
    theme: "formats",
    hero: { icon: "bolt", title: "Blitz", subtitle: "Your main arena", enterAnim: "zoomIn" },
    mainStat: { label: "Blitz games", value: formats.timeClassCounts.blitz, format: "int", animation: "countUp" },
  });

  push(slides, {
    type: "content",
    id: "formats.rapid",
    theme: "formats",
    hero: { icon: "crown", title: "Rapid", subtitle: "Where you peak", enterAnim: "zoomIn" },
    mainStat: { label: "Rapid games", value: formats.timeClassCounts.rapid, format: "int", animation: "countUp" },
  });

  push(slides, {
    type: "content",
    id: "formats.bullet",
    theme: "formats",
    hero: { icon: "zap", title: "Bullet", subtitle: "Adrenaline mode", enterAnim: "zoomIn" },
    mainStat: { label: "Bullet games", value: formats.timeClassCounts.bullet, format: "int", animation: "countUp" },
  });

  // HABITS
  push(slides, {
    type: "transition",
    id: "t.habits",
    theme: "habits",
    hero: { icon: "clock", title: "Your Routine", subtitle: "When you play", enterAnim: "zoomIn" },
  });

  push(slides, {
    type: "content",
    id: "habits.peakHour",
    theme: "habits",
    hero: { icon: "sun", title: "Peak hour", subtitle: "Your most active time", enterAnim: "zoomIn" },
    mainStat: {
      label: peakHour ? `${String(peakHour.hour).padStart(2, "0")}:00` : "Peak hour",
      value: peakHour?.games ?? 0,
      format: "int",
      animation: "countUp",
    },
    visual: { type: "histogram", title: "Games by hour", data: hourHist, animation: "fadeIn" },
  });

  push(slides, {
    type: "content",
    id: "habits.peakWeekday",
    theme: "habits",
    hero: { icon: "week", title: "Peak day", subtitle: "Your busiest weekday", enterAnim: "zoomIn" },
    mainStat: {
      label: peakWeekday ? `${WD[peakWeekday.weekday]}` : "Peak day",
      value: peakWeekday?.games ?? 0,
      format: "int",
      animation: "countUp",
    },
    visual: { type: "barSpark", title: "Games by weekday", data: weekdayBars, animation: "fadeIn" },
  });

  // RESULTS
  push(slides, {
    type: "transition",
    id: "t.results",
    theme: "results",
    hero: { icon: "trophy", title: "The Scoreboard", subtitle: "How it went", enterAnim: "zoomIn" },
  });

  push(slides, {
    type: "content",
    id: "results.winRate",
    theme: "results",
    hero: { icon: "target", title: "Win rate", subtitle: "Overall", enterAnim: "zoomIn" },
    mainStat: { label: "Win rate", value: winRatePercent, format: "percent1", animation: "countUp" },
    blocks: [
      {
        type: "chips",
        title: "W / D / L",
        items: [
          { label: "W", value: results.overall.wdl.win.toLocaleString() },
          { label: "D", value: results.overall.wdl.draw.toLocaleString() },
          { label: "L", value: results.overall.wdl.loss.toLocaleString() },
        ],
        animation: "fadeIn",
      },
    ],
  });

  push(slides, {
    type: "content",
    id: "results.whiteBlack",
    theme: "results",
    hero: { icon: "yinYang", title: "White vs Black", subtitle: "Do you prefer the initiative?", enterAnim: "zoomIn" },
    mainStat: { label: "White win rate", value: whiteWinRate, format: "percent1", animation: "countUp" },
    blocks: [{ type: "text", text: `Black win rate: ${blackWinRate.toFixed(1)}%`, animation: "fadeIn" }],
  });

  push(slides, {
    type: "content",
    id: "results.endings",
    theme: "results",
    hero: { icon: "flag", title: "How games end", subtitle: "Most common outcomes", enterAnim: "zoomIn" },
    blocks: [{ type: "chips", title: "Top endings", items: termChips, animation: "fadeIn" }],
  });

  // RATING
  push(slides, {
    type: "transition",
    id: "t.rating",
    theme: "rating",
    hero: { icon: "graphUp", title: "Rating Journey", subtitle: "Your peak moments", enterAnim: "zoomIn" },
  });

  if (peakRating?.fen) {
    push(slides, {
      type: "content",
      id: "rating.peak",
      theme: "rating",
      hero: { icon: "crown", title: "Peak rating", subtitle: `${peakRating.timeClass.toUpperCase()}`, enterAnim: "zoomIn" },
      mainStat: { label: "Peak Elo", value: peakRating.rating, format: "int", animation: "countUp" },
      blocks: [{ type: "link", label: "Open the game", href: peakRating.url, animation: "fadeIn" }],
      visual: { type: "board", title: "Final position", fen: peakRating.fen, link: peakRating.url, animation: "fadeIn" },
    });
  } else if (peakRating) {
    push(slides, {
      type: "content",
      id: "rating.peak",
      theme: "rating",
      hero: { icon: "crown", title: "Peak rating", subtitle: `${peakRating.timeClass.toUpperCase()}`, enterAnim: "zoomIn" },
      mainStat: { label: "Peak Elo", value: peakRating.rating, format: "int", animation: "countUp" },
      blocks: [{ type: "link", label: "Open the game", href: peakRating.url, animation: "fadeIn" }],
    });
  }

  // HIGHLIGHTS
  push(slides, {
    type: "transition",
    id: "t.highlights",
    theme: "highlights",
    hero: { icon: "sparkles", title: "Highlights", subtitle: "Clutch moments", enterAnim: "zoomIn" },
  });

  if (upset) {
    push(slides, {
      type: "content",
      id: "highlights.upset",
      theme: "highlights",
      hero: { icon: "shock", title: "Biggest upset win", subtitle: "When you punched up", enterAnim: "zoomIn" },
      mainStat: { label: "Rating gap", value: upset.diff, format: "int", animation: "countUp" },
      blocks: [
        { type: "text", text: `vs ${upset.opponentUsername} (${upset.opponentRating})`, animation: "fadeIn" },
        { type: "link", label: "Open the game", href: upset.url, animation: "fadeIn" },
      ],
      visual: upset.fen ? { type: "board", title: "Final position", fen: upset.fen, link: upset.url, animation: "fadeIn" } : undefined,
    });
  }

  // ACCURACY
  push(slides, {
    type: "transition",
    id: "t.accuracy",
    theme: "accuracy",
    hero: { icon: "scope", title: "Accuracy", subtitle: "How clean were your games?", enterAnim: "zoomIn" },
  });

  push(slides, {
    type: "content",
    id: "accuracy.analyzed",
    theme: "accuracy",
    hero: { icon: "scan", title: "Games analyzed", subtitle: "With accuracy available", enterAnim: "zoomIn" },
    mainStat: { label: "Analyzed games", value: analyzed, format: "int", animation: "countUp" },
  });

  push(slides, {
    type: "content",
    id: "accuracy.avg",
    theme: "accuracy",
    hero: { icon: "pulse", title: "Average accuracy", subtitle: "Across analyzed games", enterAnim: "zoomIn" },
    mainStat: { label: "Avg accuracy", value: accAvg, format: "percent1", animation: "countUp" },
    visual: { type: "histogram", title: "Accuracy distribution", data: accHist, animation: "fadeIn" },
  });

  if (bestAccWin?.fen) {
    push(slides, {
      type: "content",
      id: "accuracy.bestWin",
      theme: "accuracy",
      hero: { icon: "diamond", title: "Best accuracy win", subtitle: "Perfect game", enterAnim: "zoomIn" },
      mainStat: { label: "Accuracy", value: bestAccWin.accuracy, format: "percent1", animation: "countUp" },
      blocks: [
        { type: "text", text: `vs ${bestAccWin.opponentUsername} (${bestAccWin.opponentRating})`, animation: "fadeIn" },
        { type: "link", label: "Open the game", href: bestAccWin.url, animation: "fadeIn" },
      ],
      visual: { type: "board", title: "Position", fen: bestAccWin.fen, link: bestAccWin.url, animation: "fadeIn" },
    });
  }

  // OPENINGS
  push(slides, {
    type: "transition",
    id: "t.openings",
    theme: "openings",
    hero: { icon: "book", title: "Openings", subtitle: "Your favorite starts", enterAnim: "zoomIn" },
  });

  if (topOpening) {
    push(slides, {
      type: "content",
      id: "openings.top",
      theme: "openings",
      hero: { icon: "bookMark", title: "Most played opening", subtitle: "Your signature", enterAnim: "zoomIn" },
      mainStat: { label: "Games", value: topOpening.count, format: "int", animation: "countUp" },
      blocks: [{ type: "link", label: "See opening", href: topOpening.ecoUrl, animation: "fadeIn" }],
    });
  }

  push(slides, {
    type: "content",
    id: "openings.top5",
    theme: "openings",
    hero: { icon: "bars", title: "Top openings", subtitle: "Top 5 by volume", enterAnim: "zoomIn" },
    visual: { type: "barSpark", title: "Top 5 openings", data: top5Openings, animation: "fadeIn" },
  });

  if (bestOpening) {
    push(slides, {
      type: "content",
      id: "openings.bestWR",
      theme: "openings",
      hero: { icon: "target", title: "Best win-rate opening", subtitle: "Small sample, huge results", enterAnim: "zoomIn" },
      mainStat: { label: "Win rate", value: pct01ToPercent1(bestOpening.winRate), format: "percent1", animation: "countUp" },
      blocks: [
        { type: "text", text: `${bestOpening.games} games • avg opp ${bestOpening.avgOpponentRating ?? "N/A"}`, animation: "fadeIn" },
        { type: "link", label: "See opening", href: bestOpening.ecoUrl, animation: "fadeIn" },
      ],
    });
  }

  // OUTRO
  push(slides, {
    type: "transition",
    id: "outro",
    theme: "outro",
    hero: { icon: "sparkles", title: "That’s a wrap.", subtitle: "See you next year.", enterAnim: "zoomIn" },
  });

  return {
    meta: {
      username: meta.username,
      year: meta.year,
      generatedAt: meta.generatedAt,
    },
    slides,
  };
}
