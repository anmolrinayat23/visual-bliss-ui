// Shared design tokens for the IQ Arena v2 pages (landing page and registration form).
import type { CSSProperties, ReactNode } from "react";

export const C = {
  page: "#FBFBF8",
  navy: "#0F1B4D",
  royal: "#2453E0",
  orange: "#FF6A13",
  yellow: "#FFD43B",
  paper: "#EEE7D8",
};
export const G = {
  button: "linear-gradient(90deg, #FF6A13 0%, #FF8A2B 55%, #FFA552 100%)",
  navy: "linear-gradient(135deg, #0F1B4D 0%, #1A2F86 55%, #2453E0 100%)",
  soft: "linear-gradient(135deg, #FFF6EE 0%, #FFFFFF 50%, #EEF3FF 100%)",
  border: "linear-gradient(90deg, #FF6A13 0%, #FFD43B 50%, #7FA0FF 100%)",
};
/** Gradient border on a white or soft card, using a 1.5px transparent border. */
export const gradientBorder = (fill = "#FFFFFF"): CSSProperties => ({
  border: "1.5px solid transparent",
  background: `linear-gradient(${fill}, ${fill}) padding-box, ${G.border} border-box`,
});
// Film grain, as a tiny inline SVG.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

export const Grain = ({ opacity = 0.18 }: { opacity?: number }) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 mix-blend-overlay"
    style={{ backgroundImage: GRAIN, opacity }}
  />
);

/** Handwritten orange note above a heading. */
export const Note = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`font-caveat text-2xl font-bold leading-none sm:text-[28px] ${className}`} style={{ color: C.orange }}>
    {children}
  </p>
);

/** Jagged top and bottom edges, like torn paper. Deterministic for a given seed. */
export const tornClip = (seed: number, depth = 2.6, steps = 34) => {
  const r = (i: number) => {
    const x = Math.sin(seed * 97.13 + i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    top.push(`${x.toFixed(2)}% ${(r(i) * depth).toFixed(2)}%`);
    bottom.push(`${(100 - x).toFixed(2)}% ${(100 - r(i + 500) * depth).toFixed(2)}%`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
};
