import { Squiggle } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import type { aboutPageContent } from "@/data/about-content";
import { stagger } from "@/lib/stagger";

type SpecialsContent = (typeof aboutPageContent)["specials"];

export function WhatMakesUsSpecial({ content }: { content: SpecialsContent }) {
  return (
    <section id="specials" className="py-2 lg:py-2.5 xl:py-7">
      <Reveal className="grid items-center gap-6 lg:grid-cols-[185px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-8">
        <div data-reveal-item="">
          <h2 className="font-display text-[26px] font-extrabold leading-[1.02] tracking-[-0.02em] text-ink lg:text-[29px] xl:text-[38px]">
            {content.headingLines[0]}
            <br />
            {content.headingLines[1]}
          </h2>
          <Squiggle className="mt-2 w-[48px] xl:w-[60px]" />
        </div>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-ink/12">
          {content.items.map((item, idx) => (
            <li
              key={item.id}
              data-reveal-item=""
              style={stagger(idx + 1)}
              className="flex flex-col items-center px-3 text-center lg:px-4 xl:px-6"
            >
              <span
                className={`grid size-13 place-items-center rounded-full shadow-2xs lg:size-14 xl:size-16 ${item.badgeBgClass} ${item.badgeTextClass}`}
              >
                <Icon name={item.icon} className="size-6 xl:size-7" />
              </span>
              <h3 className="mt-2.5 text-[13px] font-extrabold leading-tight text-ink xl:mt-3.5 xl:text-[16px]">
                {item.title}
              </h3>
              <p className="mt-1 max-w-[190px] text-[10.5px] font-medium leading-[1.36] text-body xl:mt-1.5 xl:text-[13px]">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
