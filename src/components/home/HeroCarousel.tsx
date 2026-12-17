"use client";

import gsap from "gsap";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HeroSlideText, HeroSlideVisual } from "@/components/home/HeroSlide";
import { HeroYellowShape } from "@/components/ui/AccentArtwork";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { heroSlides } from "@/data/hero-slides";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const AUTOPLAY_MS = 5000;
const SWIPE_PX = 48;
const LAST = heroSlides.length - 1;

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [statusText, setStatusText] = useState("");
  const reduced = useReducedMotion();

  const rootRef = useRef<HTMLElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const swipeStart = useRef<number | null>(null);
  const isStaticMode = useRef(false);

  useEffect(() => {
    isStaticMode.current = new URLSearchParams(window.location.search).get("static") === "1";
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    ctxRef.current = gsap.context(() => {}, rootRef);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      tlRef.current?.kill();
      ctxRef.current?.revert();
    };
  }, []);

  const transitionTo = useCallback(
    (nextIndex: number, announce = true) => {
      const target = ((nextIndex % heroSlides.length) + heroSlides.length) % heroSlides.length;
      const prev = activeRef.current;
      if (target === prev) return;

      const dir =
        (target > prev && !(prev === 0 && target === LAST)) || (prev === LAST && target === 0)
          ? 1
          : -1;

      activeRef.current = target;
      setIndex(target);
      if (announce) {
        setStatusText(`Slide ${target + 1} of ${heroSlides.length}: ${heroSlides[target].title}`);
      }

      const root = rootRef.current;
      if (!root) return;

      tlRef.current?.kill();

      const getEl = (attr: string, i: number) =>
        root.querySelector<HTMLElement>(`[${attr}="${i}"]`);

      if (reduced || isStaticMode.current) {
        heroSlides.forEach((_, i) => {
          const active = i === target;
          const plate = getEl("data-hero-plate", i);
          const text = getEl("data-hero-text", i);
          const title = getEl("data-hero-title", i);
          const desc = getEl("data-hero-desc", i);
          const badge = getEl("data-hero-badge", i);
          if (plate) gsap.set(plate, { clearProps: "transform", opacity: active ? 1 : 0 });
          if (text) gsap.set(text, { opacity: active ? 1 : 0, pointerEvents: active ? "auto" : "none" });
          if (title) gsap.set(title, { clearProps: "transform", opacity: 1 });
          if (desc) gsap.set(desc, { clearProps: "transform", opacity: 1 });
          if (badge) gsap.set(badge, { clearProps: "transform", opacity: active ? 1 : 0 });
        });
        return;
      }

      const fromPlate = getEl("data-hero-plate", prev);
      const toPlate = getEl("data-hero-plate", target);
      const fromText = getEl("data-hero-text", prev);
      const toText = getEl("data-hero-text", target);
      const toTitle = getEl("data-hero-title", target);
      const toDesc = getEl("data-hero-desc", target);
      const fromBadge = getEl("data-hero-badge", prev);
      const toBadge = getEl("data-hero-badge", target);

      ctxRef.current?.add(() => {
        // Immediately hide any third slide that is neither outgoing nor incoming
        heroSlides.forEach((_, i) => {
          if (i !== prev && i !== target) {
            const p = getEl("data-hero-plate", i);
            const t = getEl("data-hero-text", i);
            const b = getEl("data-hero-badge", i);
            if (p) gsap.set(p, { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
            if (t) gsap.set(t, { opacity: 0, pointerEvents: "none" });
            if (b) gsap.set(b, { opacity: 0, scale: 1, rotation: 0 });
          }
        });

        const tl = gsap.timeline({ defaults: { overwrite: "auto", force3D: true } });
        tlRef.current = tl;
        const soft = "power2.inOut";

        // Outgoing text, badge and dish leave together; the incoming set starts before they finish,
        // so the stage is never empty and nothing pops.
        if (fromText) tl.to(fromText, { y: -12 * dir, opacity: 0, duration: 0.4, ease: soft, pointerEvents: "none" }, 0);
        if (fromBadge) tl.to(fromBadge, { scale: 0.85, opacity: 0, duration: 0.3, ease: soft }, 0);
        if (fromPlate) {
          tl.to(fromPlate, { x: -90 * dir, scale: 0.94, duration: 0.8, ease: soft }, 0).to(
            fromPlate,
            { opacity: 0, duration: 0.45, ease: "power1.in" },
            0.15
          );
        }
        if (blobRef.current) {
          tl.to(blobRef.current, { scale: 1.03, x: 8 * dir, duration: 0.5, ease: "sine.inOut" }, 0).to(
            blobRef.current,
            { scale: 1, x: 0, duration: 0.6, ease: "power2.out" },
            0.5
          );
        }

        if (toPlate) {
          tl.fromTo(
            toPlate,
            { x: 90 * dir, y: 0, scale: 0.94, opacity: Number(gsap.getProperty(toPlate, "opacity")) },
            { x: 0, scale: 1, opacity: 1, duration: 0.95, ease: "power3.out" },
            0.2
          );
        }
        if (toText) tl.set(toText, { opacity: 1, y: 0, pointerEvents: "auto" }, 0.25);
        if (toTitle) tl.fromTo(toTitle, { y: 16 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.28);
        if (toDesc) tl.fromTo(toDesc, { y: 12 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.4);
        if (toBadge) tl.fromTo(toBadge, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.3)" }, 0.55);
      });
    },
    [reduced]
  );

  useEffect(() => {
    if (paused || pageHidden || reduced || isStaticMode.current) return;
    const timer = setTimeout(() => transitionTo(index + 1, false), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [index, paused, pageHidden, reduced, transitionTo]);

  const onPointerUp = (x: number) => {
    if (swipeStart.current === null) return;
    const dx = x - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > SWIPE_PX) {
      transitionTo(dx < 0 ? index + 1 : index - 1);
    }
  };

  const onDotsKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      transitionTo(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      transitionTo(index - 1);
    }
  };

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Featured dishes"
      className="touch-pan-y overflow-x-clip pb-2 pt-4 md:pt-8 xl:pb-3 xl:pt-12"
      onPointerDown={(e) => {
        swipeStart.current = e.clientX;
      }}
      onPointerUp={(e) => onPointerUp(e.clientX)}
    >
      <h1 className="sr-only">Jaipur Rasoi — Authentic Rajasthani Restaurant</h1>

      <Container>
        <div className="grid items-center gap-3 md:grid-cols-[0.86fr_1.14fr] xl:grid-cols-[43fr_57fr] xl:gap-6">
          {/* Left column: synchronized heading, description, and stationary CTAs */}
          <div className="relative z-10 py-0">
            <div className="grid min-h-[132px] items-start xl:min-h-[190px]" aria-live="off">
              {heroSlides.map((slide, i) => (
                <HeroSlideText key={slide.id} slide={slide} index={i} isActive={i === index} />
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-5 xl:mt-7 xl:gap-8">
              <Button href="/#popular" className="px-5 py-2 text-[12px] xl:px-9 xl:py-3.5 xl:text-[18px]">
                <span>Order Now</span>
                <Icon name="arrow" className="size-3.5 xl:size-5" />
              </Button>
              <Link
                href="/#menu"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-white/60 px-4 py-1.5 text-[12px] font-semibold text-ink transition-colors duration-300 hover:bg-ink hover:text-white xl:gap-2 xl:px-8 xl:py-3 xl:text-[18px]"
              >
                <span>Explore Menu</span>
                <Icon name="arrow" className="size-3.5 xl:size-5" />
              </Link>
            </div>
          </div>

          {/* Right column: organic yellow blob, animated plate arc, and scalloped badge */}
          <div className="relative mx-auto h-[230px] w-full max-w-[535px] md:h-[240px] xl:ml-auto xl:mr-0 xl:h-[380px] xl:max-w-[740px]">
            <div ref={blobRef} className="pointer-events-none absolute inset-x-[1%] bottom-[4px] top-[14px] xl:inset-x-0 xl:bottom-5 xl:top-2">
              <HeroYellowShape className="size-full text-sun-soft" />
            </div>

            {heroSlides.map((slide, i) => (
              <HeroSlideVisual key={slide.id} slide={slide} index={i} isActive={i === index} />
            ))}
          </div>
        </div>

        <p className="visually-hidden" role="status" aria-live="polite">
          {statusText}
        </p>

        {/* Three pagination dots matching Reference A, with WCAG 2.5.8 24px touch targets */}
        <div
          role="group"
          aria-label="Choose slide"
          onKeyDown={onDotsKeyDown}
          className="mt-0.5 flex items-center justify-center"
        >
          {heroSlides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show slide ${i + 1}: ${slide.title}`}
              aria-current={i === index}
              onClick={() => transitionTo(i)}
              className="relative grid size-6 cursor-pointer place-items-center after:absolute after:-inset-y-2.5 after:inset-x-0"
            >
              <span
                className={`block size-2 rounded-full transition-colors duration-300 ${
                  i === index ? "bg-ink" : "bg-ink/25"
                }`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="visually-hidden focus:not-sr-only focus:ml-2 focus:rounded-full focus:bg-white focus:px-2.5 focus:py-1 focus:text-[10px] focus:font-semibold"
          >
            {paused ? "Play slide autoplay" : "Pause slide autoplay"}
          </button>
        </div>
      </Container>
    </section>
  );
}
