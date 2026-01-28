import type { ReactNode } from "react";

const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "rgba(255,255,255,0.92)",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function renderIcon(name: string): ReactNode {
  switch (name) {
    case "chess":
      return (
        <svg {...base}>
          <path d="M7 21h10" />
          <path d="M8 21l1-8h6l1 8" />
          <path d="M9 7h6" />
          <path d="M10 3h4v4h-4z" />
          <path d="M9 13c-1.5-1-2.5-2.3-2.5-4.3C6.5 6 8.5 5 10 5" />
          <path d="M15 13c1.5-1 2.5-2.3 2.5-4.3C17.5 6 15.5 5 14 5" />
        </svg>
      );
    case "flame":
      return (
        <svg {...base}>
          <path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-6 0 2-1 3-2 4 0-3-2-6-5-9C8 8 6 10 6 14c0 5 2 8 6 8z" />
        </svg>
      );
    case "timer":
    case "clock":
      return (
        <svg {...base}>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 13l3-2" />
          <path d="M9 2h6" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...base}>
          <path d="M8 4h8v4a4 4 0 0 1-8 0V4z" />
          <path d="M6 6H4a2 2 0 0 0 2 4" />
          <path d="M18 6h2a2 2 0 0 1-2 4" />
          <path d="M10 14v3" />
          <path d="M14 14v3" />
          <path d="M8 21h8" />
        </svg>
      );
    case "chart":
    case "graphUp":
      return (
        <svg {...base}>
          <path d="M4 18V6" />
          <path d="M4 18h16" />
          <path d="M7 14l3-4 3 2 4-6" />
        </svg>
      );
    case "star":
      return (
        <svg {...base}>
          <path d="M12 2l2.6 7.6H22l-6.2 4.5 2.3 7.7L12 17.7 5.9 21.8l2.3-7.7L2 9.6h7.4z" />
        </svg>
      );
    default:
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 12h6" />
        </svg>
      );
  }
}
