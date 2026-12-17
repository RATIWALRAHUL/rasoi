import { useId } from "react";
import { HawaMahalArtwork } from "@/components/ui/AccentArtwork";

/** Shared inline SVG masks & regional architectural line art for `/about`. */
export function AboutHeroBlobBg({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 360" fill="none" className={className}>
      <path
        d="M32 215C16 125 96 42 246 20C398 -2 558 46 582 152C604 252 536 336 392 346C228 358 50 315 32 215Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Smooth yellow backing silhouette behind Our Journey photograph. */
export function AboutJourneyBlobBg({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 520 300" fill="none" className={className}>
      <path
        d="M28 164C12 86 72 22 250 14C420 6 500 58 506 146C512 232 458 286 284 288C114 290 44 242 28 164Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Framed Hawa Mahal hero mask producing the smooth organic curved edges seen in the reference. */
export function AboutHeroMaskedFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const clipId = useId().replace(/:/g, "");
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0.04,0.52 C0.01,0.22 0.22,0.05 0.56,0.03 C0.87,0.01 0.99,0.20 0.99,0.52 C0.99,0.84 0.87,0.98 0.54,0.97 C0.22,0.96 0.07,0.82 0.04,0.52 Z" />
          </clipPath>
        </defs>
      </svg>
      <div style={{ clipPath: `url(#${clipId})` }} className="relative size-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

/** Organic rounded frame mask matching Reference Our Journey left interior photo. */
export function AboutJourneyMask({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const clipId = useId().replace(/:/g, "");
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0.02,0.48 C0.01,0.14 0.14,0.03 0.50,0.02 C0.88,0.01 0.99,0.16 0.98,0.52 C0.97,0.86 0.85,0.98 0.50,0.98 C0.13,0.98 0.03,0.82 0.02,0.48 Z" />
          </clipPath>
        </defs>
      </svg>
      <div style={{ clipPath: `url(#${clipId})` }} className="relative size-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

/** Sweeping curved photo mask for Amber Fort inside the bottom Heritage banner. */
export function HeritageFortMask({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const clipId = useId().replace(/:/g, "");
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0,0.22 C0,0.08 0.14,0.02 0.56,0.03 C0.78,0.03 0.91,0.28 0.98,0.68 C1.02,0.89 0.94,1 0.78,1 L0.12,1 C0.04,1 0,0.92 0,0.78 Z" />
          </clipPath>
        </defs>
      </svg>
      <div style={{ clipPath: `url(#${clipId})` }} className="relative size-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

/** Fine warm-sand architectural Hawa Mahal skyline & desert caravan etching for the stats banner. */
export function DesertCaravanArtwork({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden="true">
      <HawaMahalArtwork className="absolute -bottom-1 left-0 h-[96%] w-[62%] opacity-65" />
      <svg
        viewBox="0 0 360 120"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="relative z-10 size-full"
      >
        {/* Rolling sand dunes */}
        <path d="M0 105 Q95 90 190 103 T355 98" strokeWidth="1" opacity="0.55" />
        <path d="M12 115 Q125 97 235 111 T355 112" strokeWidth="0.85" opacity="0.4" />

        {/* Camel & handler silhouette walking across the desert dune */}
        <g transform="translate(216, 42)" strokeWidth="1.2" opacity="0.88">
          <path
            d="M14 40 C16 30 22 25 27 25 C31 25 33 28 36 27 C39 26 42 20 45 20 C48 20 50 26 52 29 C54 31 58 29 59 24 C60 19 59 12 63 11 C66 10 70 11 71 13 C72 15 69 17 66 17 C63 17 64 26 60 33 C58 37 54 40 53 45 L51 64 M47 44 L45 64 M27 43 L24 64 M19 42 L15 64"
            fill="currentColor"
            fillOpacity="0.24"
          />
          <path d="M70 15 Q82 28 94 34" strokeWidth="0.8" />
          <circle cx="96" cy="30" r="3.2" fill="currentColor" fillOpacity="0.28" />
          <path d="M96 33 L94 48 M94 38 L88 34 M94 48 L90 64 M95 48 L100 64 M98 37 L103 44" />
        </g>
      </svg>
    </div>
  );
}

/** Graceful Rajasthani sandstone Chhatri pavilion line illustration for Heritage banner right corner. */
export function JaipurChhatriArtwork({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 150"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Plinth steps */}
      <path d="M12 142h156" strokeWidth="1.1" />
      <rect x="24" y="132" width="132" height="10" strokeWidth="0.9" />
      <rect x="34" y="124" width="112" height="8" strokeWidth="0.85" />

      {/* Four carved columns & cusped Rajput arches */}
      {[42, 68, 108, 134].map((x) => (
        <g key={x}>
          <rect x={x} y="66" width="5" height="58" strokeWidth="0.9" />
          <path d={`M${x - 2} 66h9M${x - 1} 124h7`} strokeWidth="0.8" />
        </g>
      ))}
      {/* Arches between pillars */}
      <path d="M47 80 Q58 67 68 80" strokeWidth="0.85" />
      <path d="M73 82 Q90 64 108 82" strokeWidth="1" />
      <path d="M113 80 Q124 67 134 80" strokeWidth="0.85" />

      {/* Overhanging eave (Chhajja) */}
      <path d="M24 66 L36 58 H144 L156 66 Z" strokeWidth="0.95" />
      <path d="M36 58 V50 H144 V58" strokeWidth="0.85" />

      {/* Fluted central dome & side corner miniature domes */}
      <path d="M40 50 C40 38 56 34 56 50" strokeWidth="0.85" />
      <path d="M48 39 v-5" strokeWidth="0.8" />

      <path d="M62 50 C62 24 84 14 90 12 C96 14 118 24 118 50" strokeWidth="1.1" />
      <path d="M74 50 C74 28 86 16 90 12 C94 16 106 28 106 50" strokeWidth="0.65" opacity="0.7" />
      <path d="M90 12 V3 M87 6 h6" strokeWidth="0.95" />
      <circle cx="90" cy="3" r="1.4" fill="currentColor" stroke="none" />

      <path d="M124 50 C124 38 140 34 140 50" strokeWidth="0.85" />
      <path d="M132 39 v-5" strokeWidth="0.8" />
    </svg>
  );
}
