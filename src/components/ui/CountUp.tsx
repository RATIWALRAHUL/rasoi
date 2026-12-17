"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DURATION_MS = 1400;

/** Counts a value like "50K+" up from 0 when it scrolls into view. The final text reserves the width. */
export function CountUp({ value }: { value: string }) {
  const [, digits, suffix] = value.match(/^(\d+)(.*)$/) ?? [value, "", ""];
  const target = Number(digits);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !digits || el.getBoundingClientRect().top < window.innerHeight) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION_MS, 1);
          setCurrent(Math.round(target * (1 - (1 - t) ** 3)));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px 12% 0px" }
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [digits, reduced, target]);

  return (
    <span ref={ref} className="relative inline-grid">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">{value}</span>
      <span aria-hidden className="col-start-1 row-start-1">{current === null ? value : `${current}${suffix}`}</span>
    </span>
  );
}
