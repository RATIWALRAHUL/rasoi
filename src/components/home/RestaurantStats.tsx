import { CountUp } from "@/components/ui/CountUp";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { stats } from "@/data/site-content";

export function RestaurantStats() {
  return (
    <section aria-label="Our restaurant in numbers" className="py-2 xl:py-6">
      <Reveal>
        <div className="grid items-center gap-4 rounded-[20px] bg-mist px-6 py-3 lg:grid-cols-[155px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)] xl:rounded-[28px] xl:px-10 xl:py-4">
          <SectionHeading className="text-[clamp(18px,2.05vw,21px)] leading-[1.02]">
            Our
            <br />
            restaurant
            <br />
            in numbers
          </SectionHeading>

          <dl className="grid grid-cols-2 gap-4 text-center md:grid-cols-4 md:gap-0 md:divide-x md:divide-ink/20">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-0.5 px-2">
                <Icon name={s.icon} className="size-5 text-ink/85 xl:size-8" />
                <dd className="font-display text-[21px] font-extrabold leading-tight text-ink xl:text-[32px]">
                  <CountUp value={s.value} />
                </dd>
                <dt className="text-[10.5px] font-medium text-ink/85 xl:text-[15px]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </section>
  );
}
