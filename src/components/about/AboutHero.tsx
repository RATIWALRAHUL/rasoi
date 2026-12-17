"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AboutHeroBlobBg, AboutHeroMaskedFrame } from "@/components/about/AboutArtwork";
import { BurstStrokes } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { aboutPageContent } from "@/data/about-content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type HeroContent = (typeof aboutPageContent)["hero"];

export function AboutHero({ content }: { content: HeroContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const isStatic = new URLSearchParams(window.location.search).get("static") === "1";
    if (reducedMotion || isStatic || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { force3D: true } });

      if (textRef.current) {
        tl.fromTo(
          textRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power3.out", clearProps: "transform" },
          0,
        );
      }

      if (actionsRef.current) {
        tl.fromTo(
          actionsRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          0.14,
        );
      }

      if (visualRef.current) {
        tl.fromTo(
          visualRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.75, ease: "power2.out", clearProps: "transform" },
          0.08,
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={rootRef} className="overflow-x-clip pb-2 pt-2 md:pt-3 lg:py-2.5 xl:pb-8 xl:pt-8">
      <Container>
        <div className="grid items-center gap-6 md:grid-cols-[43fr_57fr] xl:grid-cols-[42fr_58fr] xl:gap-8">
          {/* Left editorial copy + CTAs */}
          <div className="relative z-10 py-1">
            <div ref={textRef}>
              <p className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink/80 xl:text-[13px]">
                <span aria-hidden="true" className="h-[1.5px] w-7 bg-ink/35" />
                <span>{content.eyebrow}</span>
                <span aria-hidden="true" className="h-[1.5px] w-7 bg-ink/35" />
              </p>

              <h1 className="mt-2 font-display text-[38px] font-extrabold leading-[0.96] tracking-[-0.025em] text-ink sm:text-[44px] lg:text-[48px] xl:mt-3 xl:text-[62px]">
                <span className="inline-flex items-start">
                  <span>{content.titleTop}</span>
                  <BurstStrokes className="-mt-1 ml-1.5 size-6 text-accent lg:size-7 xl:size-8" />
                </span>
                <br />
                {content.titleBottom}
              </h1>

              <p className="mt-3 max-w-[330px] text-[13px] font-medium leading-[1.4] text-body lg:max-w-[360px] lg:text-[13.5px] xl:mt-4 xl:max-w-[440px] xl:text-[17px] xl:leading-[1.5]">
                {content.description}
              </p>
            </div>

            <div ref={actionsRef} className="mt-4 flex flex-wrap items-center gap-4 xl:mt-6 xl:gap-5">
              <Link
                href={content.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-[12px] font-bold text-brand shadow-[0_4px_12px_rgb(255_210_51/0.42)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-saffron-hover xl:px-7 xl:py-3.5 xl:text-[15px]"
              >
                <span>{content.primaryCta.label}</span>
                <Icon name="arrow" className="size-3.5 xl:size-4" />
              </Link>

              <Link
                href={content.secondaryCta.href}
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ink transition-colors hover:text-accent xl:text-[15px]"
              >
                <span>{content.secondaryCta.label}</span>
                <Icon name="pin" className="size-3.5 text-ink/80 xl:size-4" />
              </Link>
            </div>
          </div>

          {/* Right Hawa Mahal architectural visual framed over yellow organic shape */}
          <div
            ref={visualRef}
            className="relative mx-auto flex h-[220px] w-full max-w-[560px] items-center justify-center md:mx-0 md:h-[240px] md:max-w-none lg:h-[258px] xl:h-[385px]"
          >
            <AboutHeroBlobBg className="pointer-events-none absolute -inset-x-[2%] inset-y-[3%] size-full text-sun-soft/95" />

            <BurstStrokes className="pointer-events-none absolute bottom-5 left-[4%] z-20 size-5 rotate-[155deg] text-accent lg:size-6 xl:bottom-7 xl:size-7" />

            <AboutHeroMaskedFrame className="relative z-10 h-[92%] w-[94%]">
              <Image
                src={content.image.src}
                alt={content.image.alt}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1280px) 690px, (min-width: 768px) 520px, 92vw"
                className="object-cover object-center"
              />
            </AboutHeroMaskedFrame>
          </div>
        </div>
      </Container>
    </section>
  );
}
