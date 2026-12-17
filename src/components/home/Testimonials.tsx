import Image from "next/image";
import { Squiggle } from "@/components/ui/AccentArtwork";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { testimonials } from "@/data/site-content";
import { stagger } from "@/lib/stagger";

export function Testimonials() {
  return (
    <section id="testimonials" className="py-1.5 xl:py-10">
      <Reveal className="grid items-center gap-3 lg:grid-cols-[136px_minmax(0,1fr)] xl:grid-cols-[190px_minmax(0,1fr)] xl:gap-6">
        <ScrollRow
          label="reviews"
          both
          lead={
            <>
              <SectionHeading>
                What our
                <br />
                guests say
              </SectionHeading>
              <Squiggle />
            </>
          }
          className="gap-3 py-1 xl:gap-5 xl:py-2"
        >
          {testimonials.map((t, i) => (
            <li
              key={t.name}
              data-reveal-item=""
              style={stagger(i)}
              className="w-[82vw] max-w-[270px] shrink-0 snap-start md:max-w-none md:w-[calc((100%-2*0.75rem)/3)] xl:w-[calc((100%-2*1.25rem)/3)]"
            >
              <figure className="flex h-full items-start gap-2.5 rounded-[14px] bg-white px-3 py-2.5 xl:gap-4 xl:rounded-[22px] xl:px-6 xl:py-6 shadow-[0_3px_14px_rgb(42_15_12/0.06)] transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgb(42_15_12/0.11)]">
                <div className="relative size-8 shrink-0 overflow-hidden rounded-full bg-tile-butter xl:size-14">
                  <Image
                    src={t.avatar}
                    alt={`${t.name} portrait`}
                    fill
                    sizes="(min-width: 1280px) 56px, 36px"
                    loading="lazy"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    role="img"
                    aria-label="5 out of 5 stars"
                    className="block text-[11px] leading-none tracking-[1.5px] text-[#f5b700] xl:text-[17px]"
                  >
                    ★★★★★
                  </span>
                  <blockquote className="mt-1 text-[9.5px] leading-[1.32] text-body xl:mt-2 xl:text-[15px] xl:leading-[1.5]">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-1 text-[10px] font-bold text-ink xl:mt-2 xl:text-[15px]">
                    — {t.name}
                  </figcaption>
                </div>
              </figure>
            </li>
          ))}
        </ScrollRow>
      </Reveal>
    </section>
  );
}
