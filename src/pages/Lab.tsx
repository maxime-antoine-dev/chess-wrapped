import { useMemo, useState } from "react";
import data from "../assets/data.json";
import { createVisualizationRegistry, type WrappedResult } from "../vis";

export default function LabPage() {
  const wrapped = data as WrappedResult;

  const registry = useMemo(() => createVisualizationRegistry(), []);
  const all = useMemo(() => registry.getAll(), [registry]);

  const [activeId, setActiveId] = useState<string>(all[0]?.id ?? "");
  const active = useMemo(() => registry.get(activeId), [registry, activeId]);

  return (
    <div>
      <h1>Wrapped Lab</h1>

      <div>
        <label>
          Slide:&nbsp;
          <select value={activeId} onChange={(e) => setActiveId(e.target.value)}>
            {all.map((v) => (
              <option key={v.id} value={v.id}>
                {v.order}. {v.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <hr />

      <h2>Slide Preview</h2>
      <div>
        {active ? active.render({ wrapped }) : <div>No visualization selected.</div>}
      </div>

      <hr />

      <h2>Raw JSON (static)</h2>
      <pre>{JSON.stringify(wrapped, null, 2)}</pre>
    </div>
  );
}
