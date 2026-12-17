import { ChefSpecialCard } from "@/components/menu/ChefSpecialCard";
import { MandalaWatermark } from "@/components/menu/MenuIcons";
import { BurstStrokes, Squiggle } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { MenuItem } from "@/lib/menu/types";

export function ChefSpecialSection({ items }: { items: MenuItem[] }) {
  return (
    <section id="chefs-special" className="py-2 lg:py-2 xl:py-6">
      <Container>
        <div className="relative overflow-hidden rounded-[22px] bg-umber px-5 py-4 text-white shadow-[0_10px_28px_rgb(42_15_12/0.14)] md:px-6 lg:py-4 xl:rounded-[30px] xl:px-9 xl:py-7">
          <MandalaWatermark className="pointer-events-none absolute -bottom-10 -right-8 hidden size-56 text-[#f5dcc4]/[0.16] md:block xl:size-72" />

          <div className="relative z-10 grid items-center gap-4 lg:grid-cols-[156px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)] xl:gap-7">
            <div className="flex flex-col items-start md:items-center lg:items-start">
              <div className="relative inline-flex items-center">
                <Icon name="hat" className="size-10 text-white lg:size-11 xl:size-12" />
                <BurstStrokes className="-mt-5 ml-1 size-6 text-sun xl:size-7" />
              </div>

              <h2 className="mt-1 font-display text-[30px] font-extrabold leading-[0.94] tracking-[-0.02em] text-white lg:text-[34px] xl:text-[42px]">
                Chef&apos;s
                <br />
                Special
              </h2>
              <Squiggle className="mt-2" />
            </div>

            <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
              {items.slice(0, 4).map((item, idx) => (
                <ChefSpecialCard key={item.id} item={item} index={idx + 1} />
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
