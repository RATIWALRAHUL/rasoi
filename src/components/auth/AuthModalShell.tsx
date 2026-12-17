"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { HawaMahalArtwork, HeroYellowShape } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";

type AuthVisualPreset = "login" | "register";

const visualConfig: Record<
  AuthVisualPreset,
  {
    src: string;
    alt: string;
    width: number;
    height: number;
    blobClass: string;
    imgClass: string;
  }
> = {
  login: {
    src: "/images/dishes/shahi-paneer.webp",
    alt: "Hammered bronze bowl of rich saffron Rajasthani Shahi Paneer curry",
    width: 600,
    height: 600,
    blobClass: "-left-4 right-4 top-2 bottom-2 -rotate-[8deg]",
    imgClass: "size-[92%] drop-shadow-[0_14px_20px_rgba(42,15,12,0.22)]",
  },
  register: {
    src: "/images/dishes/dal-baati-churma.webp",
    alt: "Traditional hammered brass Rajasthani Thali with baked baatis, dal, churma, and sabzi",
    width: 600,
    height: 600,
    blobClass: "-left-2 right-2 top-3 bottom-1 -rotate-[6deg]",
    imgClass: "size-[96%] drop-shadow-[0_14px_20px_rgba(42,15,12,0.22)]",
  },
};

export function AuthModalShell({
  open,
  onClose,
  titleId,
  brandHeading,
  brandDescription,
  formHeading,
  visual,
  closeLabel = "Close authentication modal",
  children,
}: {
  open: boolean;
  onClose: () => void;
  titleId: string;
  brandHeading: string;
  brandDescription: string;
  formHeading: string;
  visual: AuthVisualPreset;
  closeLabel?: string;
  children: ReactNode;
}) {
  const dialogRef = useModalDialog(open);
  const art = visualConfig[visual];

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby={titleId}
      onClose={() => onClose()}
      className="jr-modal m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] max-w-[760px] overflow-y-auto rounded-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.34)] backdrop:bg-brand/45"
    >
      <div className="grid min-h-0 md:grid-cols-[0.94fr_1.06fr]">
        {/* Left Brand Showcase Column (matches Jaipur Rasoi cream showcase card) */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-callout/35 px-5 pb-4 pt-5 sm:px-7 sm:py-7 md:min-h-[450px]">
          <div className="relative z-10 flex items-start justify-between gap-3 md:block">
            <div className="min-w-0 flex-1">
              <Image
                src="/images/brand/logo-v2.webp"
                alt="Jaipur Rasoi"
                width={760}
                height={306}
                sizes="150px"
                className="h-9 w-auto sm:h-11"
              />
              <h2 className="mt-3 font-display text-2xl font-bold leading-snug tracking-tight text-brand sm:mt-4">
                {brandHeading}
              </h2>
              <p className="mt-1.5 max-w-[260px] text-[13.5px] leading-[1.6] text-body">
                {brandDescription}
              </p>
            </div>

            {/* Compact dish vignette on mobile only so the form remains visible within viewport */}
            <div className="relative grid size-20 shrink-0 place-items-center md:hidden">
              <HeroYellowShape className="absolute inset-0 size-full text-saffron" />
              <Image
                src={art.src}
                alt={art.alt}
                width={art.width}
                height={art.height}
                sizes="80px"
                className="relative z-10 size-[88%] object-contain drop-shadow-[0_6px_10px_rgba(42,15,12,0.2)]"
              />
            </div>
          </div>

          {/* Desktop organic yellow backdrop + authentic culinary plate */}
          <div className="relative z-10 my-3 hidden h-[210px] items-center justify-center md:flex">
            <div className={`pointer-events-none absolute ${art.blobClass}`}>
              <HeroYellowShape className="size-full text-saffron" />
            </div>
            <Image
              src={art.src}
              alt={art.alt}
              width={art.width}
              height={art.height}
              sizes="270px"
              className={`relative z-10 object-contain ${art.imgClass}`}
            />
          </div>

          {/* Subtle Jaipur palace line-art anchored along bottom-right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 right-0 hidden w-[195px] opacity-35 md:block"
          >
            <HawaMahalArtwork className="h-auto w-full text-[#8e674d]" />
          </div>
        </div>

        {/* Right Interactive Form Column */}
        <div className="relative flex flex-col justify-center border-t border-border bg-surface px-5 pb-6 pt-5 sm:px-8 sm:py-7 md:border-l md:border-t-0">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={closeLabel}
            className="absolute right-4 top-4 grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-canvas text-brand transition-colors hover:bg-saffron/35"
          >
            <Icon name="close" className="size-4" />
          </button>

          <div className="pr-10">
            <h1
              id={titleId}
              className="inline-block font-display text-2xl font-bold leading-tight text-brand sm:text-[26px]"
            >
              <span className="relative inline-block pb-1.5">
                {formHeading}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 10"
                  fill="none"
                  className="absolute bottom-0 left-0 h-2 w-12 text-saffron"
                >
                  <path
                    d="M2 7.5C18 2 42 1.5 62 5"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
          </div>

          <div className="mt-4">{children}</div>
        </div>
      </div>
    </dialog>
  );
}
