import { useMemo, useState } from "react";
import data from "../assets/data.json";
import type { WrappedResult } from "../vis/types";
import { createVisualizationRegistry } from "../vis";
import { SlideFrame } from "../components/SlideFrame";

export default function LabPage() {
  const wrapped = data as WrappedResult;

  const registry = useMemo(() => createVisualizationRegistry(), []);
  const all = useMemo(() => registry.getAll(), [registry]);

  const [activeId, setActiveId] = useState<string>(all[0]?.id ?? "");
  const active = useMemo(() => registry.get(activeId), [registry, activeId]);

  return (
    <div style={{ padding: 16, fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial" }}>
      <h1 style={{ margin: "0 0 12px 0" }}>Wrapped Lab</h1>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          Slide:
          <select value={activeId} onChange={(e) => setActiveId(e.target.value)}>
            {all.map((v) => (
              <option key={v.id} value={v.id}>
                {v.order}. {v.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SlideFrame>
        {active ? active.render({ wrapped }) : <div>No visualization selected.</div>}
      </SlideFrame>

      <div style={{ marginTop: 16 }}>
        <details>
          <summary style={{ cursor: "pointer" }}>Raw JSON (static)</summary>
          <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(wrapped, null, 2)}</pre>
        </details>
      </div>
    </div>
  );
}
