import data from "../assets/data.json";
import type { WrappedResult } from "../wrapped/types";
import { buildDeck } from "../wrapped/buildDeck";
import { SlidePlayer } from "../wrapped-ui/SlidePlayer";

export default function LabPage() {
  const wrapped = data as WrappedResult;
  const deck = buildDeck(wrapped);

  return (
    <div className="deckLab">
      <div className="deckLab__header">
        <div>
          <div className="deckLab__title">Wrapped — Slide Engine (Lab)</div>
          <div className="deckLab__sub">
            Arrow keys ← → to navigate • Responsive 16:9 desktop, 9:16 mobile
          </div>
        </div>

        <div className="deckLab__row">
          <button
            className="deckLab__btn"
            onClick={() => {
              navigator.clipboard?.writeText(JSON.stringify(deck, null, 2));
            }}
          >
            Copy deck JSON
          </button>
        </div>
      </div>

      <SlidePlayer deck={deck} />

      <details>
        <summary className="deckLab__btn" style={{ display: "inline-flex" }}>
          Show deck JSON (debug)
        </summary>
        <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(deck, null, 2)}</pre>
      </details>
    </div>
  );
}
