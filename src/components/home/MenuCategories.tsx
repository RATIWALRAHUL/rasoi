import Image from "next/image";
import Link from "next/link";
import { Squiggle } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { menuCategories } from "@/data/categories";
import { toneBg } from "@/lib/tone";
import { stagger } from "@/lib/stagger";

export function MenuCategories() {
  return (
    <section id="menu" className="py-1.5 xl:py-10">
      <Reveal className="grid items-center gap-3 lg:grid-cols-[136px_minmax(0,1fr)] xl:grid-cols-[190px_minmax(0,1fr)] xl:gap-6">
        <div>
          <SectionHeading>
            Explore
            <br />
            our menu
          </SectionHeading>
          <Squiggle />
        </div>

        <ScrollRow label="categories" both overlayArrows className="gap-2 lg:justify-between xl:gap-3">
          {menuCategories.map((c, i) => (
            <li key={c.label} data-reveal-item="" style={stagger(i)} className="shrink-0 snap-start">
              <Link
                href="/#popular"
                className="group flex w-[82px] flex-col items-center text-center text-[11px] font-bold leading-[1.15] text-ink xl:w-[112px] xl:text-[14px]"
              >
                <span
                  className={`grid size-[82px] place-items-center rounded-[18px] p-1 xl:size-[112px] xl:rounded-[26px] xl:p-1.5 transition-transform duration-300 group-hover:-translate-y-0.5 ${toneBg[c.tone]}`}
                >
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    width={c.image.width}
                    height={c.image.height}
                    sizes="(min-width: 1280px) 112px, 78px"
                    loading="lazy"
                    className="size-[90%] object-contain drop-shadow-[0_4px_6px_rgba(42,15,12,0.18)] transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-1.5 xl:mt-3">
                  {c.labelLines ? (
                    <>
                      {c.labelLines[0]}
                      <br />
                      {c.labelLines[1]}
                    </>
                  ) : (
                    c.label
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ScrollRow>
      </Reveal>
    </section>
  );
}
