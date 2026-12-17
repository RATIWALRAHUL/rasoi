"use client";

import Image from "next/image";
import { useState } from "react";
import { MandalaWatermark } from "@/components/menu/MenuIcons";
import { useStore } from "@/components/providers/StoreProvider";
import {
  BurstStrokes,
  HawaMahalArtwork,
  HeroYellowShape,
  Squiggle,
} from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { MenuItem } from "@/lib/menu/types";

const thaliHighlights = ["Golden Baatis", "Dal Tadka", "Seasonal Sabzis", "Mint Raita"];

type ThaliCallout = {
  id: string;
  name: string;
  quantity: string;
  /** Center point on the 1000x800 platter image */
  dot: [number, number];
  /** Elbow bend point along leader line */
  elbow: [number, number];
  /** Horizontal tip point where the label card anchors */
  tip: [number, number];
  side: "left" | "right";
};

const thaliCallouts: ThaliCallout[] = [
  {
    id: "sabzi",
    name: "Rajasthani Sabzi",
    quantity: "1 Katori · 180g",
    dot: [350, 184],
    elbow: [185, 76],
    tip: [115, 76],
    side: "left",
  },
  {
    id: "dal",
    name: "Panchmel Dal",
    quantity: "1 Katori · 180g",
    dot: [195, 365],
    elbow: [78, 365],
    tip: [25, 365],
    side: "left",
  },
  {
    id: "baati",
    name: "Baked Ghee Baati",
    quantity: "2 Pieces · Pure Ghee",
    dot: [368, 568],
    elbow: [176, 688],
    tip: [105, 688],
    side: "left",
  },
  {
    id: "paneer",
    name: "Shahi Paneer",
    quantity: "1 Katori · 180g",
    dot: [626, 176],
    elbow: [825, 76],
    tip: [888, 76],
    side: "right",
  },
  {
    id: "raita",
    name: "Cool Mint Raita",
    quantity: "1 Katori · 140g",
    dot: [812, 328],
    elbow: [935, 328],
    tip: [988, 328],
    side: "right",
  },
  {
    id: "salad",
    name: "Onion & Green Chilli",
    quantity: "1 Fresh Serve",
    dot: [765, 535],
    elbow: [865, 678],
    tip: [922, 678],
    side: "right",
  },
];

export function ThaliPromotion({ promoThali }: { promoThali: MenuItem }) {
  const { addToCart, pendingItemIds, openDishDetail } = useStore();
  const [showCallouts, setShowCallouts] = useState(false);
  const busy = pendingItemIds.has(`cart:${promoThali.id}`);

  return (
    <section id="thali-promotion" className="pb-5 pt-2 lg:py-3.5 xl:pb-10 xl:pt-5">
      <Container>
        <div className="relative overflow-hidden rounded-[24px] border border-[#d49a58]/25 bg-[linear-gradient(120deg,#fcf0de_0%,#fffaf2_46%,#fae6c8_100%)] px-6 py-5 shadow-[0_12px_32px_rgb(42_15_12/0.07)] md:px-8 lg:px-9 lg:py-6 xl:rounded-[32px] xl:px-12 xl:py-8">
          {/* Subtle decorative mandala on top-left corner */}
          <MandalaWatermark className="pointer-events-none absolute -left-8 -top-8 size-36 text-[#b87b2d]/[0.14] xl:-left-10 xl:-top-10 xl:size-48" />

          {/* Warm radial ambient glow behind the royal thali */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-1/2 hidden h-64 w-96 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(253,215,41,0.22)_0%,transparent_70%)] md:block xl:h-80 xl:w-[32rem]"
          />

          {/* Architectural Hawa Mahal line art anchored along the bottom-right horizon */}
          <HawaMahalArtwork className="pointer-events-none absolute bottom-0 right-1 hidden h-[155px] w-[280px] text-[#9c6b43]/45 md:block lg:h-[168px] lg:w-[300px] xl:right-4 xl:h-[224px] xl:w-[400px]" />

          <div className="relative z-10 grid items-center gap-6 md:grid-cols-[270px_minmax(0,1fr)] lg:grid-cols-[315px_minmax(0,1fr)] xl:grid-cols-[415px_minmax(0,1fr)] xl:gap-8">
            {/* Left content & royal highlights */}
            <div>
              <h2 className="font-display text-[30px] font-extrabold leading-[0.95] tracking-[-0.02em] text-ink lg:text-[36px] xl:text-[46px]">
                Rajasthani
                <br />
                Thali
              </h2>
              <Squiggle className="mt-1.5 w-14 xl:w-20" />

              <p className="mt-2.5 max-w-[300px] text-[12.5px] font-medium leading-[1.38] text-body lg:text-[13.5px] xl:mt-3 xl:max-w-[360px] xl:text-[15.5px]">
                A royal combination of traditional flavours crafted for a complete Jaipur feast.
              </p>

              {/* Highlight chips */}
              <ul aria-label="Included platter highlights" className="mt-3 flex flex-wrap gap-1.5 xl:mt-4 xl:gap-2">
                {thaliHighlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="rounded-full border border-[#b87b2d]/20 bg-white/80 px-2.5 py-1 text-[10.5px] font-semibold text-ink/85 shadow-2xs xl:px-3 xl:text-[12px]"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 xl:mt-6 xl:gap-3">
                <button
                  type="button"
                  disabled={!promoThali.isAvailable || busy}
                  onClick={() => addToCart(promoThali.id)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-[12px] font-bold text-brand shadow-[0_4px_12px_rgb(255_210_51/0.42)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-50 xl:px-7 xl:py-3 xl:text-[15px]"
                >
                  <span>{promoThali.isAvailable ? "Order Now" : "Currently Unavailable"}</span>
                  <Icon name="arrow" className="size-3.5 xl:size-4" />
                </button>

                <button
                  type="button"
                  onClick={() => openDishDetail(promoThali)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-white/85 px-4 py-2.5 text-[12px] font-bold text-ink transition-colors hover:border-ink/35 hover:bg-white xl:px-5 xl:py-3 xl:text-[14px]"
                >
                  <span>View Details</span>
                </button>
              </div>
            </div>

            {/* Right commanding thali presentation + interactive hover diagram callouts */}
            <div className="relative flex flex-col items-center justify-center">
              <div
                data-thali-stage=""
                onMouseEnter={() => setShowCallouts(true)}
                onMouseLeave={() => setShowCallouts(false)}
                onFocus={() => setShowCallouts(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setShowCallouts(false);
                }}
                className="group/thali relative mx-auto aspect-[5/4] w-[86%] max-w-[300px] md:w-[265px] lg:w-[295px] xl:w-[395px] xl:max-w-none"
              >
                <div className="pointer-events-none absolute -inset-x-[8%] inset-y-[10%] -rotate-[6deg]">
                  <HeroYellowShape className="size-full text-sun-soft/90" />
                </div>

                <BurstStrokes className="pointer-events-none absolute bottom-6 left-[-4%] z-10 size-5 rotate-[175deg] text-sun xl:size-7" />

                <button
                  type="button"
                  onClick={() => openDishDetail(promoThali)}
                  aria-label={`Inspect ${promoThali.name} ingredients and portions`}
                  className="relative z-20 size-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ink"
                >
                  <Image
                    src={promoThali.imageUrl}
                    alt={promoThali.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 440px, (min-width: 768px) 320px, 86vw"
                    loading="lazy"
                    className={`object-contain drop-shadow-[0_18px_28px_rgba(42,15,12,0.22)] transition-transform duration-300 motion-reduce:transition-none ${
                      showCallouts ? "scale-[1.03]" : "group-hover/thali:scale-[1.03]"
                    }`}
                  />
                </button>

                {/* Desktop diagram leader lines & item/quantity labels on hover or focus */}
                <div
                  aria-hidden={!showCallouts}
                  className={`pointer-events-none absolute inset-0 z-30 hidden opacity-0 transition-opacity duration-200 group-hover/thali:opacity-100 group-focus-within/thali:opacity-100 md:block motion-reduce:transition-none ${
                    showCallouts ? "opacity-100" : ""
                  }`}
                >
                  <svg viewBox="0 0 1000 800" className="size-full overflow-visible">
                    {thaliCallouts.map((c, idx) => {
                      const pathD = `M ${c.dot[0]} ${c.dot[1]} L ${c.elbow[0]} ${c.elbow[1]} L ${c.tip[0]} ${c.tip[1]}`;
                      return (
                        <g
                          key={c.id}
                          style={{
                            transitionDelay: `${idx * 45}ms`,
                          }}
                          className="transition-all duration-300"
                        >
                          {/* Subtle white halo behind leader stroke so line stays sharp over food & cream */}
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#fffaf2"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeOpacity="0.9"
                            pathLength={1}
                            strokeDasharray="1"
                            className={`transition-[stroke-dashoffset] duration-400 ease-out [stroke-dashoffset:1] group-hover/thali:[stroke-dashoffset:0] group-focus-within/thali:[stroke-dashoffset:0] motion-reduce:transition-none motion-reduce:[stroke-dashoffset:0] ${
                              showCallouts ? "[stroke-dashoffset:0]" : ""
                            }`}
                          />
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#402117"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={1}
                            strokeDasharray="1"
                            className={`transition-[stroke-dashoffset] duration-400 ease-out [stroke-dashoffset:1] group-hover/thali:[stroke-dashoffset:0] group-focus-within/thali:[stroke-dashoffset:0] motion-reduce:transition-none motion-reduce:[stroke-dashoffset:0] ${
                              showCallouts ? "[stroke-dashoffset:0]" : ""
                            }`}
                          />
                          {/* Platter anchor point with bright sun center & umber ring */}
                          <circle cx={c.dot[0]} cy={c.dot[1]} r="9" fill="#2b130d" opacity="0.92" />
                          <circle cx={c.dot[0]} cy={c.dot[1]} r="5" fill="#fdd729" />
                        </g>
                      );
                    })}
                  </svg>

                  {thaliCallouts.map((c, idx) => {
                    const leftPct = (c.tip[0] / 1000) * 100;
                    const topPct = (c.tip[1] / 800) * 100;
                    return (
                      <div
                        key={c.id}
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          transitionDelay: `${idx * 45 + 60}ms`,
                        }}
                        className={`absolute -translate-y-1/2 scale-95 whitespace-nowrap rounded-xl border border-sun/45 bg-[#2b130d]/95 px-2.5 py-1 opacity-0 shadow-[0_10px_22px_rgb(24_8_5/0.32)] backdrop-blur-sm transition-all duration-300 group-hover/thali:scale-100 group-hover/thali:opacity-100 group-focus-within/thali:scale-100 group-focus-within/thali:opacity-100 motion-reduce:scale-100 motion-reduce:transition-none ${
                          c.side === "left" ? "-translate-x-full" : "translate-x-0"
                        } ${showCallouts ? "scale-100 opacity-100" : ""}`}
                      >
                        <p className="text-[10.5px] font-bold leading-tight text-[#fffaf3] xl:text-[11.5px]">
                          {c.name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] font-bold leading-none text-sun xl:text-[10.5px]">
                          {c.quantity}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Subtle prompt badge fades out as soon as diagram appears */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-2 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/10 bg-white/90 px-3 py-1 text-[10px] font-bold text-ink/80 shadow-xs transition-opacity duration-200 group-hover/thali:opacity-0 group-focus-within/thali:opacity-0 md:inline-flex ${
                    showCallouts ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <span className="size-1.5 rounded-full bg-accent" />
                  <span>Hover thali to see portions</span>
                </span>
              </div>

              {/* Compact portion legend toggle on mobile screens (< md) */}
              <div className="mt-3 w-full md:hidden">
                <button
                  type="button"
                  aria-expanded={showCallouts}
                  onClick={() => setShowCallouts((v) => !v)}
                  className="mx-auto flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-white/85 px-3.5 py-1.5 text-[11px] font-bold text-ink"
                >
                  <span>{showCallouts ? "Hide Platter Portions" : "Show Platter Portions"}</span>
                </button>
                {showCallouts && (
                  <ul className="mt-2.5 grid grid-cols-2 gap-2">
                    {thaliCallouts.map((c) => (
                      <li
                        key={c.id}
                        className="rounded-xl border border-sun/35 bg-[#2b130d] px-2.5 py-1.5 text-left"
                      >
                        <p className="text-[11px] font-bold text-[#fffaf3]">{c.name}</p>
                        <p className="text-[10px] font-semibold text-sun">{c.quantity}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
