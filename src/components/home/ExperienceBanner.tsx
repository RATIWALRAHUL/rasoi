"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BurstStrokes, HawaMahalArtwork } from "@/components/ui/AccentArtwork";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { stagger } from "@/lib/stagger";

const DINING_SCENES = [
  {
    src: "/images/restaurant/dining-hall-v2.webp",
    label: "Heritage Dining Hall",
    alt: "Warm lantern-lit Jaipur restaurant interior with timber beams, framed gallery walls, and wooden dining tables",
  },
  {
    src: "/images/restaurant/dining-arches-v2.webp",
    label: "Arched Dining Alcove",
    alt: "Candlelit stone-arch dining alcove with carved column and white-draped restaurant tables",
  },
  {
    src: "/images/restaurant/palace-courtyard-v2.webp",
    label: "Palace Courtyard",
    alt: "Historic Jaipur palace courtyard featuring sculpted sandstone arches, jharokha balconies, and manicured gardens",
  },
] as const;

export function ExperienceBanner() {
  const [active, setActive] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (hoverPaused || userPaused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % DINING_SCENES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [hoverPaused, userPaused, reducedMotion]);

  return (
    <section id="experience" className="py-2 xl:py-10">
      <Reveal>
        <div className="relative grid items-center gap-5 overflow-hidden rounded-[24px] bg-cocoa p-3.5 text-white md:grid-cols-[340px_1fr] lg:grid-cols-[376px_1fr] xl:grid-cols-[44fr_56fr] xl:gap-10 xl:rounded-[32px] xl:p-4">
          <div
            data-reveal-clip=""
            role="region"
            aria-roledescription="carousel"
            aria-label="Jaipur dining ambience gallery"
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onFocus={() => setHoverPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setHoverPaused(false);
            }}
            className="relative h-[164px] w-full overflow-hidden rounded-[16px] bg-cocoa-dark xl:h-[268px] xl:rounded-[24px]"
          >
            {DINING_SCENES.map((scene, idx) => {
              const isCurrent = idx === active;
              return (
                <div
                  key={scene.src}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
                    isCurrent ? "z-10 opacity-100" : "z-0 opacity-0"
                  }`}
                >
                  <Image
                    src={scene.src}
                    alt={scene.alt}
                    fill
                    sizes="(min-width: 1280px) 580px, (min-width: 768px) 380px, 95vw"
                    loading="lazy"
                    className="object-cover"
                  />
                </div>
              );
            })}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-11 bg-gradient-to-t from-black/50 to-transparent" />

            <div
              role="group"
              aria-label="Dining ambience photo controls"
              className="absolute bottom-2 right-2.5 z-30 flex items-center rounded-full bg-black/40 px-1.5 backdrop-blur-xs xl:bottom-2.5 xl:right-3"
            >
              {DINING_SCENES.map((scene, idx) => {
                const isCurrent = idx === active;
                return (
                  <button
                    key={scene.label}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`Show ${scene.label}`}
                    aria-current={isCurrent ? "true" : undefined}
                    className="grid min-h-[24px] min-w-[24px] cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sun"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isCurrent ? "w-4 bg-sun" : "w-1.5 bg-white/75 hover:bg-white"
                      }`}
                    />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play ambience slideshow" : "Pause ambience slideshow"}
                className="ml-0.5 grid min-h-[24px] min-w-[24px] cursor-pointer place-items-center text-white/90 hover:text-sun focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sun"
              >
                {userPaused ? (
                  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5 fill-current">
                    <path d="M3 2.2v7.6L9.5 6 3 2.2Z" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5 fill-current">
                    <rect x="2.5" y="2.2" width="2.3" height="7.6" rx="0.6" />
                    <rect x="7.2" y="2.2" width="2.3" height="7.6" rx="0.6" />
                  </svg>
                )}
              </button>
            </div>

            <p role="status" aria-live="polite" className="visually-hidden">
              {`Showing ${DINING_SCENES[active].label} (${active + 1} of ${DINING_SCENES.length})`}
            </p>
          </div>

          <div className="relative z-10 py-1 md:pr-[160px] lg:pr-[240px] xl:pr-[clamp(300px,calc(25vw+24px),384px)]">
            <h2
              data-reveal-item=""
              style={stagger(1)}
              className="font-display text-[clamp(24px,2.8vw,30px)] font-extrabold leading-[0.98] xl:text-[clamp(30px,2.6vw,38px)] xl:leading-[1.02] tracking-[-0.015em]"
            >
              A True
              <BurstStrokes className="-mt-4 ml-1.5 inline-block size-6 text-[#f59e0b] xl:size-9" />
              <br />
              Jaipur Dining
              <br />
              Experience
            </h2>
            <p
              data-reveal-item=""
              style={stagger(2)}
              className="mt-2 mb-3.5 max-w-[245px] text-[11px] leading-[1.38] text-white/90 xl:mb-5 xl:mt-3 xl:max-w-[340px] xl:text-[16px] xl:leading-[1.5]"
            >
              Traditional recipes, local flavours and a warm Rajasthani ambience.
            </p>
            <div data-reveal-item="" style={stagger(3)}>
              <Button href="/#why" className="px-4 py-1.5 text-[11px] xl:px-7 xl:py-3 xl:text-[15px]">
                <span>Learn More</span>
                <Icon name="arrow" className="size-3.5" />
              </Button>
            </div>
          </div>

          <HawaMahalArtwork
            className="pointer-events-none absolute bottom-0 right-4 hidden h-[168px] w-[285px] xl:right-6 xl:h-auto xl:w-[clamp(290px,26vw,380px)] text-[#f5dcc4]/65 md:block"
          />
        </div>
      </Reveal>
    </section>
  );
}
