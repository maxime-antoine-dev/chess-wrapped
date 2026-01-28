import type { SlideSpec } from "../wrapped/deckTypes";
import { renderIcon } from "./icons";

export function SlideRenderer(props: { slide: SlideSpec }) {
  const s = props.slide;

  if (s.type === "transition") {
    return (
      <div className="slideFrame__inner">
        <div className={`hero anim-${s.hero.enterAnim ?? "zoomIn"}`}>
          <div className="hero__icon">{renderIcon(s.hero.icon)}</div>
          <div>
            <div className="hero__title">{s.hero.title}</div>
            {s.hero.subtitle ? <div className="hero__subtitle">{s.hero.subtitle}</div> : null}
          </div>
        </div>

        <div className="block anim-fadeIn anim-delay-2">
          <div className="block__title">Theme</div>
          <pre className="block__pre">{JSON.stringify({ theme: s.theme, id: s.id }, null, 2)}</pre>
        </div>
      </div>
    );
  }

  // content slide
  return (
    <div className="slideFrame__inner">
      <div className={`hero anim-${s.hero.enterAnim ?? "zoomIn"}`}>
        <div className="hero__icon">{renderIcon(s.hero.icon)}</div>
        <div>
          <div className="hero__title">{s.hero.title}</div>
          {s.hero.subtitle ? <div className="hero__subtitle">{s.hero.subtitle}</div> : null}
        </div>
      </div>

      {s.mainStat ? (
        <div className="mainStat anim-fadeIn anim-delay-1">
          <div className="mainStat__label">{s.mainStat.label}</div>
          <div className="mainStat__value">{String(s.mainStat.value)}</div>
          {s.mainStat.subtitle ? <div className="mainStat__sub">{s.mainStat.subtitle}</div> : null}
        </div>
      ) : null}

      {s.blocks?.length ? (
        <div className="block anim-fadeIn anim-delay-2">
          <div className="block__title">Blocks (raw)</div>
          <pre className="block__pre">{JSON.stringify(s.blocks, null, 2)}</pre>
        </div>
      ) : null}

      {s.visual ? (
        <div className="block anim-fadeIn anim-delay-3">
          <div className="block__title">Visual (raw)</div>
          <pre className="block__pre">{JSON.stringify(s.visual, null, 2)}</pre>
        </div>
      ) : null}
    </div>
  );
}
