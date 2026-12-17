"use client";

import { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import { Squiggle } from "@/components/ui/AccentArtwork";
import { FoodCard } from "@/components/ui/FoodCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { dishes, dishFilters } from "@/data/dishes";

export function PopularDishes() {
  const [filter, setFilter] = useState(dishFilters[0]);
  const { wishlistIds, toggleWishlist } = useStore();
  const visible = filter === "All" ? dishes : dishes.filter((d) => d.category === filter);

  return (
    <section id="popular" className="py-2 xl:py-10">
      <Reveal className="grid items-start gap-3 lg:grid-cols-[136px_minmax(0,1fr)] xl:grid-cols-[190px_minmax(0,1fr)] xl:gap-6">
        <div className="pt-2 xl:pt-4">
          <SectionHeading>
            Our
            <br />
            popular
            <br />
            dishes
          </SectionHeading>
          <Squiggle />
        </div>

        <div className="min-w-0">
          <div className="mb-3.5 flex flex-wrap items-center gap-2 xl:mb-6">
            <div role="group" aria-label="Filter dishes" className="flex flex-1 flex-wrap justify-center gap-2">
              {dishFilters.map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f)}
                    className={`relative h-7 rounded-full px-4 text-[11px] font-semibold transition-colors xl:h-10 xl:px-6 xl:text-[14px] after:absolute after:-inset-y-2 after:inset-x-0 xl:after:hidden ${
                      active
                        ? "bg-sun font-bold text-ink shadow-[0_2px_6px_rgb(253_215_41/0.35)]"
                        : "bg-white text-ink/85 shadow-[0_1px_5px_rgb(42_15_12/0.07)] hover:bg-sun/25"
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setFilter(dishFilters[0])}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold text-ink xl:text-[14px]"
            >
              <span>View All</span>
              <Icon name="arrow" className="size-3.5" />
            </button>
          </div>

          {visible.length ? (
            <ScrollRow label="dishes" both overlayArrows className="gap-3.5 px-1 xl:gap-8">
              {visible.map((d, i) => (
                <FoodCard
                  key={d.slug}
                  index={i}
                  dish={d}
                  wished={wishlistIds.has(d.slug)}
                  onToggleWish={() => void toggleWishlist(d.slug)}
                />
              ))}
            </ScrollRow>
          ) : (
            <p className="py-8 text-center text-xs text-body">
              More {filter} dishes are coming soon.
            </p>
          )}
        </div>
      </Reveal>
    </section>
  );
}
