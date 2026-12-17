import { DesertCaravanArtwork } from "@/components/about/AboutArtwork";
import { CountUp } from "@/components/ui/CountUp";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import type { AboutStatItem } from "@/data/about-content";
import { stagger } from "@/lib/stagger";

export function AboutStatistics({ stats }: { stats: AboutStatItem[] }) {
  return (
    <section aria-label="Jaipur Rasoi highlights" className="py-2 lg:py-2.5 xl:py-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-[22px] bg-umber px-5 py-4 text-white shadow-[0_12px_28px_rgb(42_15_12/0.16)] md:px-6 lg:py-4 xl:rounded-[30px] xl:px-10 xl:py-7">
          <div className="relative z-10 grid items-center gap-5 lg:grid-cols-[310px_minmax(0,1fr)] xl:grid-cols-[410px_minmax(0,1fr)] xl:gap-8">
            <div data-reveal-item="" className="hidden items-center justify-center lg:flex">
              <DesertCaravanArtwork className="h-[88px] w-full text-[#e7bf93] xl:h-[118px]" />
            </div>

            <dl className="grid grid-cols-2 gap-y-5 text-center sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-white/18">
              {stats.map((stat, idx) => (
                <div
                  key={stat.id}
                  data-reveal-item=""
                  style={stagger(idx + 1)}
                  className="flex flex-col items-center justify-center px-3"
                >
                  <Icon name={stat.icon} className="size-5 text-sun xl:size-7" />
                  <dd className="mt-1 font-display text-[22px] font-extrabold leading-tight tracking-[-0.015em] text-white xl:mt-1.5 xl:text-[31px]">
                    {stat.isNumeric ? <CountUp value={stat.value} /> : stat.value}
                  </dd>
                  <dt className="mt-0.5 text-[10.5px] font-medium text-white/85 xl:text-[13.5px]">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
