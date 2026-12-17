"use client";

import { useEffect, useRef } from "react";
import { MenuCategoryIcon } from "@/components/menu/MenuIcons";
import { Container } from "@/components/ui/Container";
import type { MenuCategoryId, MenuNavCategory } from "@/lib/menu/types";

export function CategoryNavigation({
  categories,
  activeCategory,
  onSelectCategory,
}: {
  categories: MenuNavCategory[];
  activeCategory: MenuCategoryId;
  onSelectCategory: (id: MenuCategoryId) => void;
}) {
  const activeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeBtnRef.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [activeCategory]);

  return (
    <section aria-label="Menu category filter" className="py-1.5 lg:py-1.5 xl:py-3.5">
      <Container>
        <div
          role="group"
          aria-label="Filter menu by category"
          className="flex snap-x snap-proximity items-center gap-2.5 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-8 lg:overflow-visible xl:gap-4"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                ref={isActive ? activeBtnRef : undefined}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectCategory(cat.id)}
                className={`group relative flex h-[62px] min-w-[98px] flex-none cursor-pointer snap-start flex-col items-center justify-center gap-1 rounded-[28px] px-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 lg:h-[64px] lg:rounded-[28px] xl:h-[82px] xl:rounded-[34px] ${
                  isActive
                    ? "bg-umber text-white shadow-[0_6px_14px_rgb(42_15_12/0.2)]"
                    : "border border-ink/[0.06] bg-[#fffcf7] text-ink shadow-[0_2px_8px_rgb(42_15_12/0.05)] hover:-translate-y-0.5 hover:bg-[#fdeed9]"
                }`}
              >
                <MenuCategoryIcon
                  icon={cat.icon}
                  className={`size-[21px] transition-transform duration-200 group-hover:scale-110 lg:size-[23px] xl:size-[26px] ${
                    isActive ? "text-sun" : "text-ink/85"
                  }`}
                />
                <span className="whitespace-nowrap text-[11px] font-bold leading-none lg:text-[11.5px] xl:text-[13px]">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
