import Image from "next/image";
import { HeritageFortMask, JaipurChhatriArtwork } from "@/components/about/AboutArtwork";
import { BurstStrokes } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import type { aboutPageContent } from "@/data/about-content";
import { stagger } from "@/lib/stagger";
type HeritageContent = (typeof aboutPageContent)["heritage"];
export function JaipurHeritage({ content }: { content: HeritageContent }) {
  return (
    <section id="heritage" className="pb-4 pt-2 lg:pb-5 lg:pt-2.5 xl:pb-10 xl:pt-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-[22px] border border-ink/[0.05] bg-[linear-gradient(120deg,#fbf4e8_0%,#fdf8ef_55%,#f6ead6_100%)] shadow-[0_8px_24px_rgb(42_15_12/0.06)] xl:rounded-[30px]">
          <JaipurChhatriArtwork className="pointer-events-none absolute bottom-0 right-1 hidden h-[112px] w-[134px] text-[#9b6a42]/45 md:block lg:right-2 lg:h-[120px] lg:w-[144px] xl:right-6 xl:h-[178px] xl:w-[210px]" />

          <div className="relative z-10 grid items-center md:grid-cols-[44fr_42fr_14fr] lg:grid-cols-[44fr_40fr_16fr] xl:grid-cols-[46fr_41fr_13fr]">
            {/* Left sweeping curved Amber Fort daylight panorama */}
            <div data-reveal-clip="" className="h-[164px] w-full md:h-[168px] lg:h-[174px] xl:h-[246px]">
              <HeritageFortMask className="size-full">
                <Image
                  src={content.image.src}
                  alt={content.image.alt}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1280px) 620px, (min-width: 768px) 480px, 100vw"
                  className="object-cover object-center"
                />
              </HeritageFortMask>
            </div>

            {/* Right cultural heritage copy */}
            <div
              data-reveal-item=""
              style={stagger(1)}
              className="px-6 py-4 md:px-5 lg:py-3.5 xl:px-8 xl:py-6"
            >
              <h2 className="font-display text-[25px] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink lg:text-[28px] xl:text-[38px]">
                <span className="inline-flex items-start">
                  <span>{content.headingLines[0]}</span>
                  <BurstStrokes className="-mt-1 ml-1.5 size-5 text-accent xl:size-7" />
                </span>
                <br />
                {content.headingLines[1]}
              </h2>

              <p className="mt-2 max-w-[330px] text-[11.5px] font-medium leading-[1.45] text-body lg:text-[12px] xl:mt-3 xl:max-w-[440px] xl:text-[15.5px] xl:leading-[1.55]">
                {content.description}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
