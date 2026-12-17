import type { CSSProperties } from "react";

/** Sets the stagger index read by the `data-reveal-item` transition delay in globals.css. */
export const stagger = (i: number) => ({ "--i": i }) as CSSProperties;
