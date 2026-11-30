# Chess Wrapped

**Live demo: [maxime-antoine-dev.github.io/chess-wrapped](https://maxime-antoine-dev.github.io/chess-wrapped/)** — use ← → to navigate.

A "Spotify Wrapped" for Chess.com players: a whole year of games turned into a story of
~30 animated slides — how much you played, when, in which time controls, how it went,
your rating peaks, your clutch wins, your accuracy and your signature openings.

The demo plays my own 2025 season (`maxime_chess_fr`): 2,534 games over 201 active days.

## How it works

```text
Chess.com public API ──► stats pipeline ──► WrappedResult ──► deck builder ──► slide engine
 (one request per month)   (src/lib)          (typed JSON)     (src/wrapped)    (src/wrapped-ui)
```

- **Stats pipeline** (`src/lib/wrapped.ts`) — fetches a player's monthly game archives from the
  public [Chess.com API](https://www.chess.com/news/view/published-data-api) and folds every game
  into an accumulator: volume and streaks, time controls, hour/weekday habits, results by colour,
  game endings, rating journey, upsets, accuracy and openings. Games are processed in batches that
  yield to the UI thread, so a year of several thousand games never freezes the page.
- **Deck builder** (`src/wrapped/buildDeck.ts`) — turns the stats into a declarative deck: a list of
  typed slides (`content`, `transition`) carrying text, stat cards, chips and visuals.
- **Slide engine** (`src/wrapped-ui/`) — renders any deck: 16:9 on desktop, 9:16 on mobile, keyboard
  navigation, and hand-written SVG charts (bar + sparkline, donut, histograms, chessboard) with no
  charting library.

React 19 · TypeScript · Vite. No runtime dependency besides React.

## Run locally

```bash
npm ci
npm run dev
```

## Status

The slide engine and the stats pipeline are done; the demo page (`src/pages/Lab.tsx`) renders a
pre-computed season. Next step: a username form that runs the pipeline live in the browser.
