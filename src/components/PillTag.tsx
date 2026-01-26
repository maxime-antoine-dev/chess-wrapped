export function PillTag(props: { label: string; tone?: "neutral" | "strong" }) {
  const tone = props.tone ?? "neutral";
  const bg =
    tone === "strong" ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)";
  const bd =
    tone === "strong" ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.10)";
  const tx = tone === "strong" ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.78)";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 999,
        background: bg,
        border: `1px solid ${bd}`,
        color: tx,
        fontSize: 12,
        fontWeight: 650,
        letterSpacing: 0.2,
        userSelect: "none",
      }}
    >
      {props.label}
    </span>
  );
}
