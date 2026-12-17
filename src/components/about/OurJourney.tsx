import Image from "next/image";
import { AboutJourneyBlobBg, AboutJourneyMask } from "@/components/about/AboutArtwork";
import { BurstStrokes, Squiggle } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import type { aboutPageContent } from "@/data/about-content";
import { stagger } from "@/lib/stagger";

type JourneyContent = (typeof aboutPageContent)["journey"];

export function OurJourney({ content }: { content: JourneyContent }) {
  return (
    <section id="journey" className="py-2 lg:py-2.5 xl:py-7">
      <Reveal className="grid items-center gap-6 md:grid-cols-[49fr_51fr] lg:gap-8 xl:gap-12">
        {/* Left interior photograph in curved mask over smooth organic yellow backing */}
        <div data-reveal-clip="" className="relative mx-auto w-full max-w-[500px] md:max-w-none">
          <BurstStrokes className="pointer-events-none absolute -left-2 -top-2 z-20 size-5 -scale-x-100 text-sun lg:size-6 xl:-left-3 xl:-top-3 xl:size-7" />

          <AboutJourneyBlobBg className="pointer-events-none absolute -bottom-2 -right-2 left-[12%] top-[14%] h-[88%] w-[90%] text-sun-soft/95" />

          <AboutJourneyMask className="relative z-10 aspect-[16/8.6] w-full">
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 620px, (min-width: 768px) 460px, 92vw"
              className="object-cover object-center"
            />
          </AboutJourneyMask>
        </div>

        {/* Right narrative copy */}
        <div data-reveal-item="" style={stagger(1)} className="py-1">
          <h2 className="font-display text-[28px] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink lg:text-[32px] xl:text-[42px]">
            {content.heading}
          </h2>
          <Squiggle className="mt-1.5 w-[50px] xl:w-[64px]" />

          <div className="mt-3 space-y-3 xl:mt-5">
            {content.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="max-w-[460px] text-[12.5px] font-medium leading-[1.52] text-body lg:text-[13px] xl:max-w-[560px] xl:text-[16.5px] xl:leading-[1.6]"
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
