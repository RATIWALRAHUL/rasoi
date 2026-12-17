import Image from "next/image";
import { ScallopedBadge } from "@/components/ui/AccentArtwork";
import type { HeroSlide as HeroSlideData } from "@/types/content";

export function HeroSlideText({
  slide,
  index,
  isActive,
}: {
  slide: HeroSlideData;
  index: number;
  isActive: boolean;
}) {
  return (
    <div
      data-hero-text={index}
      aria-hidden={!isActive}
      inert={!isActive}
      className={`col-start-1 row-start-1 ${index === 0 ? "" : "pointer-events-none opacity-0"}`}
    >
      <h2
        data-hero-title={index}
        className="font-display text-[clamp(30px,4.2vw,42px)] font-extrabold leading-[1.08] xl:text-[clamp(50px,4.4vw,64px)] xl:leading-[1.08] tracking-[-0.02em] text-ink"
      >
        {slide.titleTop}
        <br />
        <span className="relative inline-block">
          {slide.titleBottom}
          <svg aria-hidden="true" viewBox="0 0 64 12" fill="none" className="absolute -bottom-1.5 left-0 h-2.5 w-12 text-sun xl:-bottom-2.5 xl:h-3 xl:w-[72px]">
            <path d="M2 9C16 2 40 1 62 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </span>
      </h2>
      <p
        data-hero-desc={index}
        className="mt-2 max-w-[320px] text-[12px] font-medium leading-[1.36] text-ink/85 xl:mt-6 xl:max-w-[500px] xl:text-[19px] xl:leading-[1.5]"
      >
        {slide.description}
      </p>
    </div>
  );
}

export function HeroSlideVisual({
  slide,
  index,
  isActive,
}: {
  slide: HeroSlideData;
  index: number;
  isActive: boolean;
}) {
  return (
    <>
      <div
        data-hero-plate={index}
        aria-hidden={!isActive}
        className={`pointer-events-none absolute inset-x-[0%] -top-3 -bottom-2 will-change-transform ${
          index === 0 ? "" : "opacity-0"
        }`}
      >
        <Image
          src={slide.image.src}
          alt={isActive ? slide.image.alt : ""}
          fill
          sizes="(min-width: 1280px) 740px, (min-width: 768px) 460px, 85vw"
          priority={index === 0}
          fetchPriority={index === 0 ? "high" : "low"}
          className="object-contain drop-shadow-[0_14px_22px_rgba(42,15,12,0.24)]"
        />
      </div>

      <div
        data-hero-badge={index}
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 top-1 z-20 size-[104px] md:size-[116px] xl:right-0 xl:top-0 xl:size-[172px] will-change-transform ${
          index === 0 ? "" : "opacity-0"
        }`}
      >
        <ScallopedBadge lines={slide.badgeLines} className="size-full" />
      </div>
    </>
  );
}
