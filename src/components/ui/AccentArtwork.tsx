import { Icon } from "@/components/ui/Icon";
/** Hand-drawn golden squiggle wave placed beneath left section headings. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 54 10"
      fill="none"
      className={`mt-1.5 h-[8px] w-[46px] text-sun ${className}`}
    >
      <path
        d="M2 6.5c4.5-4 8.5-4 12.5 0s8 4 12.5 0 8-4 12.5 0 7.5 3.5 12.5 0"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Three subtle hand-drawn accent burst strokes seen around Hero, Banner, Chef, and Phones. */
export function BurstStrokes({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 28"
      fill="none"
      className={className}
    >
      <path d="M5 17 13 3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 21 25 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M13 25 28 21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Smooth asymmetric rounded yellow backdrop matching Reference A's hero plate stage. */
export function HeroYellowShape({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 540 250"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M28 196 C12 115 88 22 252 14 C412 6 516 74 522 162 C527 216 502 242 448 242 L68 242 C36 242 32 222 28 196 Z"
        fill="currentColor"
      />
    </svg>
  );
}

const SCALLOPS = 14;
// Evenly lobed circle (radius wobbles by +-3.6 around 53.5 on a 120 box); computed once, identical on server and client.
const SEAL_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 320; i++) {
    const t = (i / 320) * Math.PI * 2;
    const r = 53.5 + 3.6 * Math.cos(SCALLOPS * t);
    pts.push(`${(60 + r * Math.cos(t)).toFixed(2)} ${(60 + r * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

/** Round chocolate-brown seal with a gold chef-hat icon and three lines of white text. */
export function ScallopedBadge({
  lines,
  className = "",
}: {
  lines: [string, string, string];
  className?: string;
}) {
  return (
    <div className={`relative grid place-items-center text-center ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 size-full drop-shadow-[0_6px_12px_rgba(42,15,12,0.28)]">
        <path fill="#7a3d15" d={SEAL_PATH} />
      </svg>
      <div className="relative z-10 flex flex-col items-center gap-0.5 px-3 text-white">
        <Icon name="hat" className="mb-0.5 size-5 text-sun xl:size-8" />
        {lines.map((line) => (
          <span key={line} className="block text-[11.5px] font-extrabold leading-[1.12] tracking-[0.01em] xl:text-[19px]">
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}

function JharokhaBay({ cx, topY, h = 28, w = 26 }: { cx: number; topY: number; h?: number; w?: number }) {
  const half = w / 2;
  const x0 = cx - half;
  const botY = topY + h;
  const archW = w * 0.28;
  return (
    <g>
      {/* Bangla curved canopy roof + finial */}
      <path d={`M${x0 - 2} ${topY + 3}Q${cx} ${topY - 7} ${cx + half + 2} ${topY + 3}Z`} strokeWidth="1" />
      <path d={`M${cx} ${topY - 3}v-5`} strokeWidth="0.8" />
      <circle cx={cx} cy={topY - 8.5} r="0.9" fill="currentColor" stroke="none" />
      {/* Projecting octagonal bay body */}
      <rect x={x0} y={topY + 3} width={w} height={h - 3} strokeWidth="0.85" />
      <path d={`M${x0 + 2} ${botY}l2 3h${w - 8}l2-3`} strokeWidth="0.65" />
      {/* Three cusped jali windows across the bay */}
      {[-1, 0, 1].map((slot) => {
        const wx = cx + slot * (w * 0.3) - archW / 2;
        const wy = topY + 7;
        const wh = h - 10;
        const r = archW / 2;
        return (
          <g key={slot}>
            <path d={`M${wx} ${wy + wh}v-${wh - r}q${r} -${r + 1.5} ${archW} 0v${wh - r}Z`} strokeWidth="0.7" />
            <path d={`M${wx + r} ${wy + 2}v${wh - 2}`} strokeWidth="0.4" opacity="0.7" />
            <path d={`M${wx + 1} ${wy + wh * 0.55}h${archW - 2}`} strokeWidth="0.4" opacity="0.7" />
          </g>
        );
      })}
    </g>
  );
}

/** Fine architectural line illustration of Jaipur's Hawa Mahal for the Dining Banner. */
export function HawaMahalArtwork({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 190"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Plinth steps & ground line */}
      <path d="M6 186h348" strokeWidth="1" />
      <path d="M26 182h308" strokeWidth="0.75" />

      {/* Tier 1: Wide Base Arcade (y=146..182) */}
      <rect x="34" y="146" width="292" height="36" strokeWidth="0.9" />
      <path d="M30 146h300M34 151h292" strokeWidth="0.75" />
      {Array.from({ length: 13 }).map((_, i) => {
        const x = 44 + i * 21.5;
        return (
          <g key={`b-${i}`}>
            <path d={`M${x} 182v-19c0-5 5-8 8-8s8 3 8 8v19`} strokeWidth="0.75" />
            <path d={`M${x + 2} 182v-14a6 6 0 0 1 12 0v14`} strokeWidth="0.5" opacity="0.75" />
            <rect x={x + 4} y={147.5} width="8" height="2.5" strokeWidth="0.5" />
          </g>
        );
      })}
      {/* Side entrance pavilion chhatris on Tier 1 */}
      <JharokhaBay cx={58} topY={120} h={26} w={22} />
      <JharokhaBay cx={302} topY={120} h={26} w={22} />

      {/* Tier 2: Main Projecting Jharokha Gallery (y=114..146) */}
      <rect x="74" y="114" width="212" height="32" strokeWidth="0.85" />
      <path d="M70 114h220" strokeWidth="0.75" />
      {[100, 140, 180, 220, 260].map((cx) => (
        <JharokhaBay key={`t2-${cx}`} cx={cx} topY={112} h={32} w={24} />
      ))}
      {[120, 160, 200, 240].map((cx) => (
        <path key={`t2a-${cx}`} d={`M${cx - 5} 144v-16a5 5 0 0 1 10 0v16`} strokeWidth="0.65" opacity="0.8" />
      ))}

      {/* Tier 3: Mid Pyramid Gallery (y=80..114) */}
      <rect x="94" y="80" width="172" height="32" strokeWidth="0.85" />
      <path d="M90 80h180" strokeWidth="0.75" />
      {[124, 180, 236].map((cx) => (
        <JharokhaBay key={`t3-${cx}`} cx={cx} topY={78} h={32} w={26} />
      ))}
      {[152, 208].map((cx) => (
        <g key={`t3a-${cx}`}>
          <path d={`M${cx - 6} 111v-17c0-4 6-7 6-7s6 3 6 7v17`} strokeWidth="0.7" />
          <circle cx={cx} cy={96} r="1.5" strokeWidth="0.5" />
        </g>
      ))}
      {/* Side Tier 3 corner turrets */}
      <path d="M94 80V66c0-5 6-9 6-9s6 4 6 9v14M100 57v-5" strokeWidth="0.8" />
      <path d="M254 80V66c0-5 6-9 6-9s6 4 6 9v14M260 57v-5" strokeWidth="0.8" />

      {/* Tier 4: Upper Palace Gallery (y=46..80) */}
      <rect x="118" y="46" width="124" height="32" strokeWidth="0.85" />
      <path d="M114 46h132" strokeWidth="0.75" />
      {[146, 180, 214].map((cx) => (
        <JharokhaBay key={`t4-${cx}`} cx={cx} topY={46} h={30} w={24} />
      ))}
      {/* Flanking Tier 4 miniature chhatris */}
      <path d="M118 46V33c0-4.5 5.5-8 5.5-8s5.5 3.5 5.5 8v13M123.5 25v-4.5" strokeWidth="0.8" />
      <path d="M231 46V33c0-4.5 5.5-8 5.5-8s5.5 3.5 5.5 8v13M236.5 25v-4.5" strokeWidth="0.8" />

      {/* Tier 5: Iconic Three-Dome Crown */}
      {/* Left wing bangla pavilion */}
      <path d="M135 46V31c0-6 9-12 11-12s11 6 11 12v15" strokeWidth="0.9" />
      <path d="M146 19v-7M142 36h8M146 27v19" strokeWidth="0.65" />
      {/* Grand center fluted dome */}
      <path d="M163 46V26c0-9 17-16 17-16s17 7 17 16v20" strokeWidth="1" />
      <path d="M170 46V26c2-7 10-14 10-14s8 7 10 14v20" strokeWidth="0.55" opacity="0.7" />
      <path d="M176 46V25c1.5-6 4-13 4-13s2.5 7 4 13v21" strokeWidth="0.5" opacity="0.6" />
      <path d="M180 10V3M178 6h4" strokeWidth="0.9" />
      <circle cx="180" cy="3" r="1.1" fill="currentColor" stroke="none" />
      {/* Right wing bangla pavilion */}
      <path d="M203 46V31c0-6 9-12 11-12s11 6 11 12v15" strokeWidth="0.9" />
      <path d="M214 19v-7M210 36h8M214 27v19" strokeWidth="0.65" />
    </svg>
  );
}
