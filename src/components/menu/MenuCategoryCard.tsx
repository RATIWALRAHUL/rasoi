import Image from "next/image";
import { MandalaWatermark } from "@/components/menu/MenuIcons";
import { Icon } from "@/components/ui/Icon";
import type { MenuCategoryCardData } from "@/lib/menu/types";
import { stagger } from "@/lib/stagger";

export function MenuCategoryCard({
  card,
  index,
  onSelect,
}: {
  card: MenuCategoryCardData;
  index: number;
  onSelect: () => void;
}) {
  const imageBoxClass =
    card.categoryId === "beverages"
      ? "-bottom-0.5 right-0.5 h-[144px] w-[124px] lg:h-[150px] lg:w-[130px] xl:h-[198px] xl:w-[168px]"
      : card.categoryId === "desserts"
        ? "-bottom-1.5 -right-1.5 h-[138px] w-[144px] lg:h-[144px] lg:w-[152px] xl:h-[192px] xl:w-[202px]"
        : card.categoryId === "rice-biryani"
          ? "-bottom-2.5 -right-3.5 h-[138px] w-[148px] lg:h-[142px] lg:w-[150px] xl:-bottom-3 xl:-right-3 xl:h-[196px] xl:w-[208px]"
          : "-bottom-2.5 -right-2.5 h-[146px] w-[156px] lg:h-[152px] lg:w-[162px] xl:-bottom-3 xl:-right-3 xl:h-[202px] xl:w-[214px]";

  return (
    <div data-reveal-item="" style={stagger(index)}>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Explore ${card.title}`}
        className={`group relative flex h-[176px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[18px] border border-ink/[0.05] p-3.5 text-left shadow-[0_3px_12px_rgb(42_15_12/0.05)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgb(42_15_12/0.11)] focus-visible:outline-2 focus-visible:outline-offset-2 lg:h-[180px] lg:p-3.5 xl:h-[238px] xl:rounded-[24px] xl:p-5 ${card.gradientClass}`}
      >
        <MandalaWatermark className="pointer-events-none absolute -right-5 -top-5 size-24 text-[#b87b2d]/[0.18] xl:-right-6 xl:-top-6 xl:size-32" />

        <div className="relative z-20 w-[46%] pr-1 lg:w-[52%]">
          <h3 className="font-display text-[17.5px] font-extrabold leading-[1.04] tracking-[-0.015em] text-ink lg:text-[18.5px] xl:text-[23px]">
            {card.titleLines ? (
              <>
                {card.titleLines[0]}
                <br />
                {card.titleLines[1]}
              </>
            ) : (
              card.title
            )}
          </h3>
          <p className="mt-1 max-w-[96px] text-[9.5px] font-medium leading-[1.24] text-body lg:max-w-[104px] lg:text-[10px] xl:mt-1.5 xl:max-w-[138px] xl:text-[12.5px]">
            {card.description}
          </p>
        </div>

        <span className="relative z-20 inline-grid size-7 place-items-center rounded-full bg-sun text-ink shadow-[0_2px_6px_rgb(253_215_41/0.4)] transition-transform duration-300 group-hover:translate-x-1 xl:size-9">
          <Icon name="arrow" className="size-3.5 xl:size-4" />
        </span>

        <div className={`pointer-events-none absolute z-10 ${imageBoxClass}`}>
          <Image
            src={card.imageUrl}
            alt={card.imageAlt}
            fill
            sizes="(min-width: 1280px) 220px, (min-width: 768px) 180px, 46vw"
            loading={index < 4 ? "eager" : "lazy"}
            className="object-contain object-bottom drop-shadow-[0_8px_12px_rgba(42,15,12,0.18)] transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
      </button>
    </div>
  );
}
