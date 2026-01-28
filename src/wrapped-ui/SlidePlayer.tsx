import { useEffect, useMemo, useState } from "react";
import type { WrappedDeck } from "../wrapped/deckTypes";
import { SlideRenderer } from "./SlideRenderer";

export function SlidePlayer(props: { deck: WrappedDeck }) {
  const slides = props.deck.slides;
  const [idx, setIdx] = useState(0);

  const count = slides.length;

  const canPrev = idx > 0;
  const canNext = idx < count - 1;

  const goPrev = () => setIdx((i) => Math.max(0, i - 1));
  const goNext = () => setIdx((i) => Math.min(count - 1, i + 1));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const active = slides[idx];

  const pips = useMemo(() => {
    // show up to 12 pips around active
    const max = 12;
    if (count <= max) return slides.map((_, i) => i);
    const start = Math.max(0, Math.min(count - max, idx - Math.floor(max / 2)));
    return Array.from({ length: max }, (_, k) => start + k);
  }, [count, idx, slides]);

  return (
    <div className="stage">
      <div style={{ width: "100%", display: "grid", placeItems: "center", gap: 12 }}>
        <div className="slideFrame">
          <SlideRenderer slide={active} />
        </div>

        <div className="playerBar" style={{ width: "min(920px, 96vw)" }}>
          <div className="playerBar__left">
            <button className="deckLab__btn" onClick={goPrev} disabled={!canPrev}>
              ← Prev
            </button>
            <button className="deckLab__btn" onClick={goNext} disabled={!canNext}>
              Next →
            </button>
          </div>

          <div className="playerBar__meta">
            <span>
              {props.deck.meta.username} • {props.deck.meta.year}
            </span>
            <span style={{ opacity: 0.6 }}>•</span>
            <span>
              {idx + 1}/{count}
            </span>
          </div>

          <div className="playerBar__right">
            <div className="pips" aria-label="Slides">
              {pips.map((i) => (
                <span
                  key={i}
                  className={`pip ${i === idx ? "pip--active" : ""}`}
                  title={slides[i]?.id}
                  onClick={() => setIdx(i)}
                  style={{ cursor: "pointer" }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
