"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { BurstStrokes, HeroYellowShape } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function MenuHero() {
  const rootRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const isStatic = new URLSearchParams(window.location.search).get("static") === "1";
    if (reducedMotion || isStatic || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { force3D: true } });

      if (headingRef.current) {
        tl.fromTo(
          headingRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power3.out", clearProps: "transform" },
          0,
        );
      }

      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          0.14,
        );
      }

      if (plateRef.current) {
        // Gentle entrance without rotation so the brass thali stays upright cleanly.
        tl.fromTo(
          plateRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.65, ease: "power2.out", clearProps: "transform" },
          0.08,
        );
      }

      if (scriptRef.current) {
        tl.fromTo(
          scriptRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", clearProps: "transform" },
          0.45,
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={rootRef} className="overflow-x-clip pb-2 pt-2 md:pt-3 lg:py-2 xl:pb-6 xl:pt-8">
      <Container>
        <div className="grid items-center gap-4 md:grid-cols-[42fr_58fr] xl:grid-cols-[41fr_59fr] xl:gap-6">
          {/* Left column */}
          <div className="relative z-10 py-1">
            <div ref={headingRef}>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink/80 lg:text-[11px] xl:text-[13px]">
                  <span aria-hidden="true" className="h-[1.5px] w-7 bg-ink/35" />
                  <span>Our Menu</span>
                  <span aria-hidden="true" className="h-[1.5px] w-7 bg-ink/35" />
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1b7a3d]/30 bg-white/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#176332] shadow-2xs xl:text-[11px]">
                  <PureVegMark className="size-3" />
                  <span>100% Pure Veg</span>
                </span>
              </div>

              <h1 className="mt-1.5 font-display text-[42px] font-extrabold leading-[0.94] tracking-[-0.025em] text-ink sm:text-[48px] lg:text-[54px] xl:mt-2.5 xl:text-[64px]">
                <span className="inline-flex items-start">
                  <span>Explore</span>
                  <BurstStrokes className="-mt-1.5 ml-1.5 size-6 text-accent lg:size-7 xl:size-8" />
                </span>
                <br />
                Our Menu
              </h1>
            </div>

            <p
              ref={descRef}
              className="mt-2 max-w-[300px] text-[13px] font-medium leading-[1.36] text-body lg:mt-2.5 lg:max-w-[340px] lg:text-[14px] xl:mt-4 xl:max-w-[420px] xl:text-[18px] xl:leading-[1.48]"
            >
              Authentic Rajasthani delicacies, traditional Indian favourites, and more.
            </p>
          </div>

          {/* Right column: yellow organic backdrop + isolated spinning brass thali + handwritten side tag */}
          <div className="relative mx-auto flex h-[230px] w-full max-w-[540px] items-center md:mx-0 md:h-[246px] md:max-w-none lg:h-[264px] xl:h-[364px]">
            {/* Organic yellow blob shifted cleanly to frame the thali */}
            <div className="pointer-events-none absolute inset-y-[14px] left-[2%] right-[16%] md:left-0 md:right-[16%] lg:inset-y-[16px]">
              <HeroYellowShape className="size-full text-sun-soft" />
            </div>

            <BurstStrokes className="pointer-events-none absolute bottom-9 left-[2%] z-10 size-5 rotate-[175deg] text-ink/80 md:left-0 lg:size-6 xl:bottom-14 xl:size-7" />

            {/* Isolated rotating thali container (never rotates the yellow backdrop) */}
            <div
              ref={plateRef}
              className="relative z-20 mx-auto mr-[14%] h-[222px] w-[82%] md:h-[238px] lg:h-[258px] lg:w-[84%] xl:mr-[15%] xl:h-[356px]"
            >
              <Image
                src="/images/menu/hero/thali-hero.webp"
                alt="Traditional brass Rajasthani thali with baked baatis, dal tadka, curries, raita, red onions, and green chilli"
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1280px) 620px, (min-width: 768px) 460px, 84vw"
                className="object-contain drop-shadow-[0_14px_22px_rgba(42,15,12,0.22)]"
              />
            </div>

            {/* Handwritten-style Authentic Rajasthani Taste signature */}
            <div
              ref={scriptRef}
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-[22%] z-20 hidden -rotate-[8deg] text-center sm:block xl:right-2"
            >
              <p
                style={{ fontFamily: "var(--font-script)" }}
                className="text-[23px] font-bold leading-[0.94] text-ink lg:text-[26px] xl:text-[31px]"
              >
                Authentic
                <br />
                Rajasthani
                <br />
                Taste
              </p>
              <svg viewBox="0 0 72 10" fill="none" className="mx-auto mt-0.5 h-2.5 w-14 text-sun lg:w-16 xl:w-20">
                <path d="M3 7C20 1.5 48 1.5 69 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
