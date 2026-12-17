"use client";

import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { storesPageCopy, type StoreOutlet } from "@/data/stores-content";

/**
 * Stylized Jaipur store locator map (dummy city street preview pending live Maps SDK integration).
 * Supports interactive pin/callout selection across Malviya Nagar & Vaishali Nagar outlets.
 */
export function StoreLocatorMap({
  outlets,
  selectedOutletId,
  onSelectOutlet,
  onBookTable,
}: {
  outlets: StoreOutlet[];
  selectedOutletId: string;
  onSelectOutlet: (id: string) => void;
  onBookTable: (id: string) => void;
}) {
  const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0];

  return (
    <section aria-labelledby="stores-map-heading" className="mt-12 md:mt-16">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="stores-map-heading"
            className="font-display text-2xl font-bold text-brand"
          >
            {storesPageCopy.mapHeading}
          </h2>
          <p className="mt-1 text-[15px] leading-[1.65] text-muted">
            {storesPageCopy.mapSubtitle}
          </p>
        </div>

        {selectedOutlet && (
          <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="rounded-full border border-border bg-surface px-3.5 py-1.5 font-semibold text-brand shadow-card">
              Selected: <strong>{selectedOutlet.shortTitle}</strong>
            </span>
            <a
              href={selectedOutlet.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative inline-flex items-center gap-1 rounded-full bg-callout px-3.5 py-1.5 font-semibold after:absolute after:-inset-y-2 after:inset-x-0 text-brand transition-colors hover:bg-saffron/45"
            >
              <span>Open in Google Maps</span>
              <Icon name="arrow-up-right" className="size-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Map Stage */}
      <div className="relative mt-5 overflow-hidden rounded-3xl border border-border bg-[#efe8da] shadow-card">
        <div className="relative h-[260px] w-full sm:h-[340px] xl:h-[370px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 420"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
          >
            <rect width="1000" height="420" fill="#efe9dc" />

            {/* City parks & green zones */}
            <path d="M40 20h150l25 90-65 30-110-40Z" fill="#dcead4" />
            <path d="M510 15h170l40 85-115 25-95-35Z" fill="#d9e8d0" />
            <path d="M770 40h210v175l-135 20-75-70Z" fill="#dcead4" />
            <path d="M220 260h180l35 120H185Z" fill="#dfebd6" />
            <path d="M620 270h150l45 125H590Z" fill="#dcead4" />

            {/* Subtle Urban Blocks */}
            <g fill="#f6f1e7">
              <rect x="260" y="36" width="90" height="58" rx="8" />
              <rect x="375" y="128" width="110" height="72" rx="8" />
              <rect x="44" y="185" width="120" height="86" rx="8" />
              <rect x="520" y="145" width="125" height="68" rx="8" />
              <rect x="815" y="255" width="130" height="92" rx="8" />
            </g>

            {/* Minor Road Grid */}
            <g stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.88">
              <path d="M-20 88 L1020 120" />
              <path d="M-20 218 L1020 175" />
              <path d="M-20 330 L1020 355" />
              <path d="M195 -20 L130 440" />
              <path d="M420 -20 L380 440" />
              <path d="M670 -20 L620 440" />
              <path d="M875 -20 L920 440" />
            </g>

            {/* Primary Jaipur Avenues */}
            <g fill="none" stroke="#9eb8cf" strokeWidth="5.5" strokeLinecap="round" opacity="0.82">
              <path d="M-10 385 C160 300 285 215 485 110 C675 18 820 88 1020 155" />
              <path d="M495 108 L545 430" />
              <path d="M290 220 C475 212 630 165 735 115" strokeDasharray="7 7" stroke="#2d1612" strokeWidth="2.5" opacity="0.35" />
            </g>
          </svg>

          {/* City Watermark Title */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 font-display text-[22px] font-extrabold tracking-[-0.02em] text-ink/85 sm:top-6 sm:text-[28px]"
          >
            Jaipur
          </span>

          {/* Interactive Outlet Pins & Callouts */}
          {outlets.map((outlet) => {
            const active = outlet.id === selectedOutletId;
            return (
              <div
                key={outlet.id}
                style={{ left: `${outlet.mapPosition.xPct}%`, top: `${outlet.mapPosition.yPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  onClick={() => onSelectOutlet(outlet.id)}
                  aria-pressed={active}
                  aria-label={`Select ${outlet.shortTitle} on map`}
                  className="group/pin flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  {/* Custom Brand Pin */}
                  <span
                    className={`relative grid size-10 place-items-center rounded-full border-2 bg-brand p-1 shadow-[0_8px_18px_rgb(45_22_18/0.35)] transition-transform duration-200 group-hover/pin:scale-110 sm:size-12 ${
                      active ? "scale-110 border-saffron ring-4 ring-saffron/45" : "border-saffron-hover"
                    }`}
                  >
                    <Image
                      src="/images/brand/logo-light-v2.webp"
                      alt=""
                      width={40}
                      height={16}
                      className="h-5 w-auto object-contain sm:h-6"
                    />
                  </span>

                  {/* Desktop / Tablet Floating Callout Card */}
                  <span
                    className={`mt-2 hidden min-w-[205px] rounded-2xl border bg-surface/95 px-3.5 py-2.5 text-left shadow-card backdrop-blur-xs transition-all duration-200 sm:block ${
                      active ? "border-saffron-hover ring-2 ring-saffron/35" : "border-border"
                    }`}
                  >
                    <span className="block font-display text-[13px] font-semibold text-brand">
                      {outlet.shortTitle}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
                      <Icon name="bike" className="size-3 shrink-0 text-muted" />
                      <span>{outlet.distanceLabel}</span>
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile Callout Selector Strip + Quick Map Utility */}
        <div className="border-t border-border bg-surface/95 p-3.5 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:px-6">
          <div className="grid grid-cols-1 gap-2 sm:hidden">
            {outlets.map((outlet) => {
              const active = outlet.id === selectedOutletId;
              return (
                <button
                  key={outlet.id}
                  type="button"
                  onClick={() => onSelectOutlet(outlet.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    active ? "border-saffron-hover bg-callout/70" : "border-border bg-surface"
                  }`}
                >
                  <div>
                    <p className="font-display text-[13.5px] font-semibold text-brand">
                      {outlet.shortTitle}
                    </p>
                    <p className="text-[11.5px] text-muted">{outlet.distanceLabel}</p>
                  </div>
                  <span className="rounded-full bg-[#e6f4e4] px-2.5 py-0.5 text-[10.5px] font-bold text-[#1b6a30]">
                    Open
                  </span>
                </button>
              );
            })}
          </div>

          <p className="hidden text-[13px] font-medium text-muted sm:block">
            Tap either Jaipur Rasoi marker to inspect hours, directions, or reserve a table.
          </p>

          {selectedOutlet && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 sm:mt-0 sm:flex-nowrap">
              <button
                type="button"
                onClick={() => onBookTable(selectedOutlet.id)}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-saffron px-4 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover sm:flex-none sm:px-6"
              >
                Book {selectedOutlet.id === "malviya-nagar" ? "Malviya Nagar" : "Vaishali Nagar"}
              </button>
              <a
                href={selectedOutlet.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-brand bg-transparent px-4 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5 sm:flex-none sm:px-5"
              >
                <span>Directions</span>
                <Icon name="arrow-up-right" className="size-3.5 shrink-0" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
