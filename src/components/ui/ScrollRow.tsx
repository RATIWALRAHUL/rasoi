"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

const arrowCls =
  "grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgb(42_15_12/0.16)] transition-transform duration-200 hover:scale-105 xl:size-11";

/** Horizontally scrolling row with optional overlapping left/right arrow buttons matching Reference A. */
export function ScrollRow({
  children,
  label,
  both = false,
  overlayArrows = false,
  lead,
  className = "",
}: {
  children: ReactNode;
  label: string;
  both?: boolean;
  overlayArrows?: boolean;
  lead?: ReactNode;
  className?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const updateEdges = () => {
    const el = track.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdge((p) => (p.left === left && p.right === right ? p : { left, right }));
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(updateEdges); // also fires once on observe
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Fade only the side that has more items, so the first/last tile is never faded at rest.
  const fade = `linear-gradient(to right, rgb(0 0 0 / ${edge.left ? 0 : 1}) 0, #000 56px, #000 calc(100% - 56px), rgb(0 0 0 / ${edge.right ? 0 : 1}) 100%)`;
  const scroll = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  if (overlayArrows) {
    return (
      <div className="relative flex min-w-0 items-center">
        {both && (
          <button
            type="button"
            aria-label={`Previous ${label}`}
            onClick={() => scroll(-1)}
            className={`${arrowCls} absolute -left-3.5 top-[42%] xl:-left-5 z-10 -translate-y-1/2`}
          >
            <Icon name="chevron-left" className="size-4" />
          </button>
        )}
        <ul
          ref={track}
          onScroll={updateEdges}
          style={{ maskImage: fade, WebkitMaskImage: fade }}
          className={`flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
        >
          {children}
        </ul>
        <button
          type="button"
          aria-label={`Next ${label}`}
          onClick={() => scroll(1)}
          className={`${arrowCls} absolute -right-3.5 top-[42%] xl:-right-5 z-10 -translate-y-1/2`}
        >
          <Icon name="chevron-right" className="size-4" />
        </button>
      </div>
    );
  }

  const arrows = (
    <div className="flex shrink-0 items-center gap-2">
      {both && (
        <button type="button" aria-label={`Previous ${label}`} onClick={() => scroll(-1)} className={arrowCls}>
          <Icon name="chevron-left" className="size-4" />
        </button>
      )}
      <button type="button" aria-label={`Next ${label}`} onClick={() => scroll(1)} className={arrowCls}>
        <Icon name="chevron-right" className="size-4" />
      </button>
    </div>
  );
  const list = (
    <ul
      ref={track}
      className={`flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {children}
    </ul>
  );

  // With a lead (e.g. a section heading), the arrows sit under it instead of beside the row.
  if (lead) {
    return (
      <>
        <div>
          {lead}
          <div className="mt-4 xl:mt-6">{arrows}</div>
        </div>
        {list}
      </>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {list}
      {arrows}
    </div>
  );
}
