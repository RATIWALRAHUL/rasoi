import { Squiggle } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import type { aboutPageContent } from "@/data/about-content";
import { stagger } from "@/lib/stagger";

type ValuesContent = (typeof aboutPageContent)["values"];

export function OurValues({ content }: { content: ValuesContent }) {
  return (
    <section id="values" className="py-2 lg:py-2.5 xl:py-6">
      <Reveal className="grid items-center gap-5 lg:grid-cols-[165px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)] xl:gap-8">
        <div data-reveal-item="">
          <h2 className="font-display text-[26px] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink lg:text-[30px] xl:text-[38px]">
            {content.heading}
          </h2>
          <Squiggle className="mt-1.5 w-[46px] xl:w-[58px]" />
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4 xl:gap-6">
          {content.items.map((val, idx) => (
            <li
              key={val.id}
              data-reveal-item=""
              style={stagger(idx + 1)}
              className={`flex items-center gap-3 rounded-[20px] border border-ink/[0.05] px-4 py-3.5 shadow-[0_3px_10px_rgb(42_15_12/0.04)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgb(42_15_12/0.09)] xl:gap-4 xl:rounded-[24px] xl:px-5 xl:py-5 ${val.cardBgClass}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full border xl:size-12 ${val.iconWrapClass}`}
              >
                <Icon name={val.icon} className="size-5 xl:size-6" />
              </span>

              <div className="min-w-0">
                <h3 className="font-display text-[13.5px] font-extrabold leading-tight text-ink xl:text-[17px]">
                  {val.title}
                </h3>
                <p className="mt-0.5 text-[10.5px] font-medium leading-[1.32] text-body xl:text-[13px]">
                  {val.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
