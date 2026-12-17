import Image from "next/image";
import { BurstStrokes } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { dishes } from "@/data/dishes";
import { stagger } from "@/lib/stagger";

const appGridItems = [
  { src: dishes[0].image.src, name: "Dal Baati", bg: "bg-tile-peach" },
  { src: dishes[1].image.src, name: "Shahi Paneer", bg: "bg-tile-butter" },
  { src: dishes[2].image.src, name: "Gatte Sabzi", bg: "bg-tile-sky" },
  { src: dishes[3].image.src, name: "Ker Sangri", bg: "bg-tile-rose" },
  { src: "/images/promotional/rajasthani-thali.webp", name: "Royal Thali", bg: "bg-tile-sage" },
  { src: dishes[4].image.src, name: "Kachori", bg: "bg-tile-butter" },
];

export function AppPromotion() {
  return (
    <section id="app" className="overflow-x-clip pb-7 pt-2 xl:pb-11 xl:pt-10">
      <Reveal>
        <div className="grid items-center gap-6 md:grid-cols-[0.95fr_1.05fr] xl:min-h-[300px] xl:gap-12">
          {/* Left overlapping tilted smartphone mockups resting directly on the cream canvas */}
          <div aria-hidden="true" className="relative mx-auto flex h-[174px] w-[290px] items-end justify-center xl:h-[305px] xl:w-[500px]">
            <BurstStrokes className="absolute left-1 top-10 size-7 -scale-x-100 text-sun xl:left-6 xl:top-16 xl:size-12" />
            <BurstStrokes className="absolute right-0 top-14 size-7 text-sun xl:right-6 xl:top-24 xl:size-12" />

            {/* Left phone: realistic iPhone chassis + menu browse grid */}
            <div
              data-reveal-item=""
              style={stagger(0)}
              className="relative z-10 -mr-4 translate-y-4 -rotate-[8deg] xl:-mr-8 xl:translate-y-6"
            >
              {/* Side volume buttons */}
              <span className="absolute -left-[2.5px] top-10 h-4 w-[3px] rounded-l bg-[#2d2623] xl:top-16 xl:h-7" />
              <span className="absolute -left-[2.5px] top-16 h-6 w-[3px] rounded-l bg-[#2d2623] xl:top-26 xl:h-9" />
              <div className="relative h-[192px] w-[114px] rounded-[22px] bg-gradient-to-b from-[#3d3430] via-[#1c1512] to-[#2e2622] p-[4.5px] shadow-[0_14px_28px_rgb(42_15_12/0.22)] xl:h-[336px] xl:w-[194px] xl:rounded-[34px] xl:p-[6.5px]">
                <div className="relative flex size-full flex-col overflow-hidden rounded-[17.5px] bg-[#fffdf9] px-2.5 pt-1.5 xl:rounded-[28px] xl:px-4 xl:pt-2.5">
                  {/* iPhone notch + speaker + camera */}
                  <div className="mx-auto mb-1 flex h-2.5 w-11 items-center justify-center gap-1 rounded-full bg-[#1a1310] xl:mb-2 xl:h-4 xl:w-18">
                    <span className="h-[2px] w-4 rounded-full bg-white/25 xl:w-7" />
                    <span className="size-1 rounded-full bg-[#386088] xl:size-1.5" />
                  </div>

                  {/* App header bar */}
                  <div className="flex items-center justify-between px-0.5 text-ink/75">
                    <svg aria-hidden="true" viewBox="0 0 16 12" className="size-2.5 xl:size-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M2 2h12M2 6h9M2 10h12" />
                    </svg>
                    <span className="font-display text-[10px] font-extrabold leading-none text-ink xl:text-[16px]">
                      Jaipur Rasoi<span className="text-accent">.</span>
                    </span>
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-2.5 xl:size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="7" cy="7" r="4.5" />
                      <path d="m11 11 3 3" />
                    </svg>
                  </div>

                  {/* 2x3 studio-cutout food grid */}
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 xl:mt-3 xl:gap-2.5">
                    {appGridItems.map((item, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col items-center justify-center rounded-lg p-1 shadow-[0_1px_3px_rgb(42_15_12/0.06)] xl:rounded-xl xl:p-1.5 ${item.bg}`}
                      >
                        <Image
                          src={item.src}
                          alt=""
                          width={72}
                          height={72}
                          sizes="56px"
                          loading="lazy"
                          className="aspect-square w-[88%] object-contain drop-shadow-[0_2px_4px_rgba(42,15,12,0.18)]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                {/* Subtle glass highlight sheen */}
                <div className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-tr from-transparent via-white/0 to-white/12 xl:rounded-[34px]" />
              </div>
            </div>

            {/* Right phone: realistic iPhone chassis + live delivery map & detailed scooter */}
            <div
              data-reveal-item=""
              style={stagger(2)}
              className="relative z-20 translate-y-6 rotate-[7deg] xl:translate-y-10"
            >
              {/* Side power button */}
              <span className="absolute -right-[2.5px] top-12 h-6 w-[3px] rounded-r bg-[#2d2623] xl:top-20 xl:h-10" />
              <div className="relative h-[174px] w-[104px] rounded-[22px] bg-gradient-to-b from-[#3d3430] via-[#1c1512] to-[#2e2622] p-[4.5px] shadow-[0_16px_30px_rgb(42_15_12/0.25)] xl:h-[304px] xl:w-[180px] xl:rounded-[34px] xl:p-[6.5px]">
                <div className="relative flex size-full flex-col justify-between overflow-hidden rounded-[17.5px] bg-[#fcf8f0] px-2 pb-5 pt-1.5 xl:rounded-[28px] xl:px-3.5 xl:pb-8 xl:pt-2.5">
                  {/* Subtle map street grid behind delivery scene */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 260"
                    className="pointer-events-none absolute inset-0 size-full opacity-65"
                    fill="none"
                  >
                    <rect width="180" height="260" fill="#fbf6ec" />
                    <path d="M-10 55 L190 35 M-10 120 L190 98 M-10 185 L190 165" stroke="#efe4d2" strokeWidth="9" />
                    <path d="M42 -10 L62 270 M122 -10 L145 270" stroke="#efe4d2" strokeWidth="8" />
                    <rect x="65" y="58" width="48" height="36" rx="6" fill="#e5eedb" opacity="0.65" />
                    <path d="M26 146 Q88 128 118 76" stroke="#e85d22" strokeWidth="2.4" strokeDasharray="5 4" strokeLinecap="round" />
                  </svg>

                  {/* Top notch & header */}
                  <div className="relative z-10">
                    <div className="mx-auto mb-1 flex h-2.5 w-10 items-center justify-center gap-1 rounded-full bg-[#1a1310] xl:mb-2 xl:h-4 xl:w-16">
                      <span className="h-[2px] w-3.5 rounded-full bg-white/25 xl:w-6" />
                      <span className="size-1 rounded-full bg-[#386088] xl:size-1.5" />
                    </div>
                    <div className="flex items-center justify-between text-[7px] font-bold text-ink/70 xl:text-[10px]">
                      <span className="grid size-3.5 place-items-center rounded-full bg-white/90 shadow-xs xl:size-5">✕</span>
                      <span className="rounded-full bg-[#e6f4ea] px-1.5 py-0.5 text-[5.5px] font-bold text-[#1e7e34] xl:px-2 xl:text-[9px]">
                        LIVE
                      </span>
                    </div>
                  </div>

                  {/* Detailed scooter courier + orange map pin illustration */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 140 120"
                    className="relative z-10 mx-auto my-0.5 h-[72px] w-[86px] xl:h-[132px] xl:w-[148px]"
                    fill="none"
                  >
                    {/* Floating orange map destination pin */}
                    <g transform="translate(52, 4)">
                      <ellipse cx="18" cy="40" rx="8" ry="2.5" fill="#2a0f0c" fillOpacity="0.16" />
                      <path
                        d="M18 38 C18 38 32 25 32 15 A14 14 0 1 0 4 15 C4 25 18 38 18 38 Z"
                        fill="#e85d22"
                      />
                      <circle cx="18" cy="14" r="5.5" fill="#fffdf9" />
                    </g>

                    {/* Scooter ground shadow */}
                    <ellipse cx="70" cy="107" rx="44" ry="5" fill="#2a0f0c" fillOpacity="0.16" />

                    {/* Rear food delivery box */}
                    <rect x="26" y="60" width="24" height="20" rx="4" fill="#e85d22" stroke="#2a0f0c" strokeWidth="2" />
                    <path d="M26 67 H50" stroke="#fdd729" strokeWidth="2.5" />
                    <circle cx="38" cy="73" r="2.2" fill="#fff" />

                    {/* Courier rider (torso, arm, helmet) */}
                    <path d="M54 64 C56 54 66 53 71 61 L78 72 L64 76 Z" fill="#4d281a" />
                    <path d="M68 62 L85 67" stroke="#2a0f0c" strokeWidth="3.5" strokeLinecap="round" />
                    <circle cx="64" cy="48" r="7.5" fill="#fdd729" stroke="#2a0f0c" strokeWidth="2" />
                    <path d="M66 44 C70 44 72 47 71 50 H63 Z" fill="#2a0f0c" />

                    {/* Rear wheel */}
                    <circle cx="40" cy="96" r="10.5" fill="#2a0f0c" />
                    <circle cx="40" cy="96" r="5" fill="#f3eadb" />
                    <circle cx="40" cy="96" r="2" fill="#2a0f0c" />

                    {/* Front wheel & fork */}
                    <circle cx="98" cy="96" r="10.5" fill="#2a0f0c" />
                    <circle cx="98" cy="96" r="5" fill="#f3eadb" />
                    <circle cx="98" cy="96" r="2" fill="#2a0f0c" />
                    <path d="M84 62 L98 96" stroke="#2a0f0c" strokeWidth="3.2" strokeLinecap="round" />

                    {/* Scooter yellow body shell + seat + headlight */}
                    <path
                      d="M32 82 C36 74 49 74 56 80 L76 80 L83 62 C86 58 92 61 90 67 L88 84 L96 86 C100 88 100 94 94 94 H38 C32 94 29 88 32 82 Z"
                      fill="#fdd729"
                      stroke="#2a0f0c"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {/* Leather seat */}
                    <path d="M47 76 Q58 72 68 77 L66 80 H46 Z" fill="#5c3219" />
                    {/* Handlebar & headlight */}
                    <path d="M79 59 H88" stroke="#2a0f0c" strokeWidth="2.8" strokeLinecap="round" />
                    <circle cx="91" cy="67" r="3.4" fill="#fff7cc" stroke="#2a0f0c" strokeWidth="1.6" />
                  </svg>

                  {/* Bottom status card */}
                  <div className="relative z-10 rounded-xl bg-white/95 px-2 py-1.5 text-center shadow-[0_2px_8px_rgb(42_15_12/0.09)] xl:px-3 xl:py-2.5">
                    <p className="text-[8.5px] font-extrabold leading-tight text-ink xl:text-[14px]">Out for Delivery</p>
                    <p className="mt-0.5 text-[7px] font-medium text-body xl:text-[11px]">Arriving in 20 mins</p>
                    <div className="mx-auto mt-1 h-1 w-4/5 overflow-hidden rounded-full bg-ink/10 xl:mt-1.5 xl:h-1.5">
                      <div className="h-full w-2/3 rounded-full bg-sun" />
                    </div>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-tr from-transparent via-white/0 to-white/12 xl:rounded-[34px]" />
              </div>
            </div>
          </div>

          {/* Right copy & store badges */}
          <div className="pb-5">
            <SectionHeading
              data-reveal-item=""
              style={stagger(3)}
              className="text-[clamp(24px,2.8vw,30px)] leading-[0.98] xl:text-[34px]!"
            >
              Order your
              <br />
              favourites on the go!
            </SectionHeading>
            <p
              data-reveal-item=""
              style={stagger(4)}
              className="mt-1.5 mb-3 max-w-[300px] text-[11.5px] leading-[1.35] text-body xl:mb-6 xl:mt-4 xl:max-w-[460px] xl:text-[17px] xl:leading-[1.5]"
            >
              Download the Jaipur Rasoi app and get your favourite dishes delivered at your doorstep.
            </p>
            <ul data-reveal-item="" style={stagger(5)} className="flex flex-wrap gap-2.5">
              <li className="flex h-[36px] items-center gap-2 rounded-[8px] bg-[#0b0b0b] px-3 text-white shadow-sm xl:h-[52px] xl:gap-3 xl:rounded-[10px] xl:px-5">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5 fill-current xl:size-7">
                  <path d="M16.4 12.8c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8s-1.6-.8-2.7-.7c-1.4 0-2.6.8-3.3 2-.1.2-1.4 2.5-.3 5.7.6 1.6 1.4 3.4 2.5 3.3 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1.6 2.4-3.2.7-1.1 1-2.2 1-2.3-.1 0-1.9-.7-1.9-2.8zM14.3 6.6c.6-.7 1-1.7.9-2.6-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.5 1 .1 1.9-.5 2.5-1.2z" />
                </svg>
                <span>
                  <span className="block text-[10px] leading-none text-white/85">Download on the</span>
                  <span className="block text-[12.5px] font-semibold leading-tight xl:text-[18px]">App Store</span>
                </span>
                <span className="sr-only"> (coming soon)</span>
              </li>
              <li className="flex h-[36px] items-center gap-2 rounded-[8px] bg-[#0b0b0b] px-3 text-white shadow-sm xl:h-[52px] xl:gap-3 xl:rounded-[10px] xl:px-5">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5 xl:size-7">
                  <path d="M4 3.5l10 9.5L4 22.5V3.5z" fill="#32bbff" />
                  <path d="M4 3.5l10 9.5 3.4-3.4L6.2 2.4C5.2 1.8 4 2.4 4 3.5z" fill="#32e07a" />
                  <path d="M14 13l3.4 3.4 2.8-1.6c.9-.5.9-1.7 0-2.2l-2.8-1.6L14 13z" fill="#ffbe00" />
                  <path d="M4 22.5l10-9.5 3.4 3.4-11.2 7.2c-1 .6-2.2 0-2.2-1.1z" fill="#ff4558" />
                </svg>
                <span>
                  <span className="block text-[10px] uppercase leading-none text-white/85">GET IT ON</span>
                  <span className="block text-[12.5px] font-semibold leading-tight xl:text-[18px]">Google Play</span>
                </span>
                <span className="sr-only"> (coming soon)</span>
              </li>
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
