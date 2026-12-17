"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { contactPageContent } from "@/data/contact-content";

const ZOOM_LEVELS = [1, 1.24, 1.5] as const;

/**
 * Interactive dummy map card for the Jaipur Rasoi location slot below Contact cards.
 * Keeps zero API-key dependency while linking cleanly to live Google Maps directions.
 */
export function ContactMapCard() {
  const [zoomIdx, setZoomIdx] = useState(0);
  const { visit } = contactPageContent.cards;
  const scale = ZOOM_LEVELS[zoomIdx];

  return (
    <div
      aria-label="Jaipur Rasoi location map preview"
      className="relative overflow-hidden rounded-2xl border border-border bg-[#f6efe2] shadow-card lg:flex-1"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[250px]">
        {/* Interactive scalable Jaipur street grid */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          preserveAspectRatio="xMidYMid slice"
          style={{ transform: `scale(${scale})` }}
          className="size-full transition-transform duration-300 ease-out motion-reduce:transition-none"
        >
          {/* Base land & city park blocks */}
          <rect width="420" height="260" fill="#f5ede0" />
          <rect x="28" y="24" width="76" height="48" rx="8" fill="#e6edd9" />
          <rect x="278" y="138" width="96" height="68" rx="10" fill="#e6edd9" />
          <rect x="116" y="34" width="66" height="44" rx="6" fill="#ede2cf" />
          <rect x="196" y="34" width="66" height="42" rx="6" fill="#ede2cf" />
          <rect x="46" y="146" width="84" height="58" rx="8" fill="#ede2cf" />
          <rect x="150" y="144" width="102" height="54" rx="8" fill="#ede2cf" />
          <rect x="292" y="42" width="84" height="52" rx="8" fill="#ede2cf" />

          {/* Secondary roads */}
          <g stroke="#fffdf9" strokeWidth="7" strokeLinecap="round">
            <path d="M-10 96 L430 82" />
            <path d="M-10 198 L430 212" />
            <path d="M138 -10 L124 270" />
            <path d="M276 -10 L262 270" />
            <path d="M356 -10 L372 270" />
          </g>

          {/* Primary arterial Jaipur corridors */}
          <g fill="none" strokeLinecap="round">
            <path d="M-15 138 Q190 120 435 110" stroke="#f7da7c" strokeWidth="10" />
            <path d="M210 -12 Q204 128 192 272" stroke="#f7da7c" strokeWidth="9" />
          </g>

          {/* Subtle roundabout near Ajmeri Gate / MI Road */}
          <circle cx="204" cy="126" r="14" fill="#fffdf9" stroke="#e4c670" strokeWidth="4" />
          <circle cx="204" cy="126" r="6" fill="#dce6cb" />

          {/* Subtle Jaipur landmark labels */}
          <g fill="#7b6154" fontSize="9.5" fontWeight="700" fontFamily="system-ui, sans-serif">
            <text x="152" y="21">Hawa Mahal</text>
            <text x="296" y="176">Central Park</text>
            <text x="58" y="124" transform="rotate(-3 58 124)">MI Road</text>
            <text x="220" y="64">Johari Bazaar</text>
          </g>
        </svg>

        {/* Centered Restaurant Marker Pin + Jaipur Rasoi Badge */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-5">
          <div className="mb-1.5 flex items-center gap-1.5 rounded-full border border-border bg-surface/95 px-3 py-1 shadow-card backdrop-blur-xs">
            <span className="size-2 rounded-full bg-[#e85d22]" />
            <span className="font-display text-[11px] font-bold text-brand">Jaipur Rasoi</span>
            <span className="text-[10px] font-semibold text-muted">· 302001</span>
          </div>

          <div className="relative grid place-items-center">
            <span
              aria-hidden="true"
              className="absolute size-11 animate-ping rounded-full bg-saffron/45 motion-reduce:animate-none"
            />
            <span
              aria-hidden="true"
              className="relative grid size-9 place-items-center rounded-full border-2 border-white bg-[#e85d22] text-white shadow-[0_8px_16px_rgb(232_93_34/0.4)]"
            >
              <Icon name="pin" className="size-4.5" />
            </span>
          </div>
        </div>

        {/* Bottom Map Footer Bar: Address badge + See on Google Maps CTA */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold text-brand shadow-card backdrop-blur-xs">
            {visit.address}
          </span>

          <a
            href={visit.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-saffron px-4 py-1.5 text-[11.5px] font-semibold text-brand shadow-card transition-colors hover:bg-saffron-hover"
          >
            <span>{visit.mapsLabel}</span>
            <Icon name="arrow-up-right" className="size-3" />
          </a>
        </div>

        {/* Top-right Map Zoom Controls (+ / - / Reset) */}
        <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-xl border border-border bg-surface/95 shadow-card backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1))}
            disabled={zoomIdx >= ZOOM_LEVELS.length - 1}
            aria-label="Zoom in map"
            className="grid size-7 cursor-pointer place-items-center text-brand transition-colors hover:bg-saffron/35 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="plus" className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            disabled={zoomIdx <= 0}
            aria-label="Zoom out map"
            className="grid size-7 cursor-pointer place-items-center border-t border-border text-brand transition-colors hover:bg-saffron/35 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="minus" className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomIdx(0)}
            aria-label="Reset map zoom"
            className="grid size-7 cursor-pointer place-items-center border-t border-border text-brand transition-colors hover:bg-saffron/35"
          >
            <Icon name="compass" className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
