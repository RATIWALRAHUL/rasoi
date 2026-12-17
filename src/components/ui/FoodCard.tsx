import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { toneBg } from "@/lib/tone";
import type { Dish } from "@/types/content";
import { stagger } from "@/lib/stagger";

export function FoodCard({
  dish,
  index,
  wished,
  onToggleWish,
}: {
  dish: Dish;
  index: number;
  wished: boolean;
  onToggleWish: () => void;
}) {
  return (
    <li
      data-reveal-item=""
      style={stagger(index)}
      className="group w-[min(56vw,170px)] shrink-0 snap-start md:w-[calc((100%-4*0.875rem)/5)] xl:w-[calc((100%-4*2rem)/5)]"
    >
      <div
        className={`relative grid aspect-square place-items-center rounded-[20px] p-1 xl:rounded-[28px] xl:p-2 transition-[translate,box-shadow] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_20px_rgb(42_15_12/0.12)] ${toneBg[dish.tone]}`}
      >
        <Image
          src={dish.image.src}
          alt={dish.image.alt}
          width={dish.image.width}
          height={dish.image.height}
          sizes="(min-width: 768px) 15vw, 56vw"
          loading="lazy"
          className="size-[95%] object-contain drop-shadow-[0_6px_10px_rgba(42,15,12,0.18)] transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transition-none"
        />
        <button
          type="button"
          aria-pressed={wished}
          aria-label={`${wished ? "Remove" : "Add"} ${dish.name} ${wished ? "from" : "to"} wishlist`}
          onClick={onToggleWish}
          className={`absolute right-1.5 top-1.5 grid size-6 place-items-center xl:right-3 xl:top-3 xl:size-8 rounded-full transition-colors ${
            wished ? "text-accent" : "text-ink/85 hover:text-ink"
          }`}
        >
          <Icon name="heart" className="size-4 xl:size-6" filled={wished} />
        </button>
      </div>
      <h3 className="mt-2 text-center text-[11.5px] font-bold leading-tight text-ink xl:mt-4 xl:text-[16px]">
        {dish.name}
      </h3>
    </li>
  );
}
