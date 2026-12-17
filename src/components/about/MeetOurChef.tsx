import Image from "next/image";
import { BurstStrokes, HeroYellowShape, Squiggle } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import type { aboutPageContent } from "@/data/about-content";
import { stagger } from "@/lib/stagger";

type ChefContent = (typeof aboutPageContent)["chef"];

export function MeetOurChef({ content }: { content: ChefContent }) {
  return (
    <section id="chef" className="py-2 lg:py-2.5 xl:py-7">
      <Reveal className="grid items-center gap-6 md:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[215px_minmax(0,1fr)_295px] xl:grid-cols-[280px_minmax(0,1fr)_390px] xl:gap-8">
        {/* Left illustrative chef visual over warm yellow organic blob */}
        <div
          data-reveal-item=""
          className="relative mx-auto flex h-[168px] w-[205px] items-end justify-center lg:h-[176px] lg:w-[215px] xl:h-[246px] xl:w-[280px]"
        >
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[132px] xl:h-[172px]">
            <HeroYellowShape className="size-full text-sun-soft" />
          </div>

          <BurstStrokes className="pointer-events-none absolute left-1.5 top-12 z-10 size-5 -scale-x-100 text-accent xl:left-2 xl:top-16 xl:size-7" />
          <BurstStrokes className="pointer-events-none absolute right-2 top-16 z-10 size-5 text-accent xl:right-3 xl:top-20 xl:size-7" />

          <div className="relative z-20 h-[172px] w-[186px] xl:h-[240px] xl:w-[258px]">
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 260px, 200px"
              className="object-contain object-bottom drop-shadow-[0_8px_14px_rgba(42,15,12,0.12)]"
            />
          </div>
        </div>

        {/* Center culinary team introduction */}
        <div data-reveal-item="" style={stagger(1)} className="py-1">
          <h2 className="font-display text-[26px] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink lg:text-[30px] xl:text-[38px]">
            {content.heading}
          </h2>
          <Squiggle className="mt-1.5 w-[48px] xl:w-[60px]" />

          <p className="mt-3 max-w-[360px] text-[12.5px] font-medium leading-[1.52] text-body xl:mt-4 xl:max-w-[440px] xl:text-[16px] xl:leading-[1.6]">
            {content.description}
          </p>
        </div>

        {/* Right cream rounded quote block */}
        <figure
          data-reveal-item=""
          style={stagger(2)}
          className="relative rounded-[20px] border border-ink/[0.06] bg-[#f8f0e4] px-6 py-5 shadow-[0_6px_18px_rgb(42_15_12/0.05)] md:col-span-2 lg:col-span-1 xl:rounded-[26px] xl:px-8 xl:py-7"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-2 font-display text-[48px] font-extrabold leading-none text-sun xl:left-5 xl:top-3 xl:text-[62px]"
          >
            &ldquo;
          </span>
          <blockquote className="relative z-10 pl-3 pt-1 font-display text-[14.5px] font-extrabold italic leading-[1.42] text-ink lg:text-[15px] xl:pl-4 xl:text-[19px]">
            {content.quote}
          </blockquote>
          <figcaption className="mt-2.5 pl-3 text-[11px] font-bold text-body/90 xl:mt-3 xl:pl-4 xl:text-[13.5px]">
            &mdash; {content.attribution}
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}
