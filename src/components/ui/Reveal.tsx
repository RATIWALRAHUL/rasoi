"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { Container } from "@/components/ui/Container";

/**
 * Container whose `[data-reveal-item]` children animate in when it first scrolls into view.
 * Sections already on screen at load are left alone (no hidden flash, no animation on load);
 * only sections below the fold are armed. Styles live in globals.css.
 */
export function Reveal({ className = "", ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.dataset.armed = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.visible = "";
        io.disconnect();
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <Container ref={ref} data-reveal="" className={className} {...props} />;
}
