import type { ReactNode } from "react";

export function SlideFrame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "min(1000px, 92vw)",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow:
          "0 20px 50px rgba(0,0,0,0.25), 0 4px 14px rgba(0,0,0,0.15)",
        background:
          "radial-gradient(1200px 900px at 20% 10%, rgba(124, 58, 237, 0.35), transparent 50%), radial-gradient(900px 900px at 80% 20%, rgba(59, 130, 246, 0.25), transparent 55%), linear-gradient(180deg, #0b1020 0%, #070a14 100%)",
        color: "#e5e7eb",
      }}
    >
      <div
        style={{
          height: "100%",
          padding: 18,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>
    </div>
  );
}
