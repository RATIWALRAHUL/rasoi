"use client";

import Image from "next/image";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { useStore } from "@/components/providers/StoreProvider";
import { Icon } from "@/components/ui/Icon";
import type { MenuItem } from "@/lib/menu/types";
import { stagger } from "@/lib/stagger";

export function ChefSpecialCard({
  item,
  index,
}: {
  item: MenuItem;
  index: number;
}) {
  const { wishlistIds, pendingItemIds, toggleWishlist, addToCart, openDishDetail } = useStore();
  const wished = wishlistIds.has(item.id);
  const cartBusy = pendingItemIds.has(`cart:${item.id}`);
  const wishBusy = pendingItemIds.has(`wish:${item.id}`);

  return (
    <li
      data-reveal-item=""
      style={stagger(index)}
      className="group relative flex flex-col justify-between rounded-[16px] bg-[#fffdf9] p-2.5 text-ink shadow-[0_6px_16px_rgb(18_6_4/0.18)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgb(18_6_4/0.26)] xl:rounded-[22px] xl:p-4"
    >
      <span
        title="Pure Vegetarian"
        aria-label="Pure Vegetarian dish"
        className="absolute left-2.5 top-2.5 z-20 inline-flex items-center xl:left-3.5 xl:top-3.5"
      >
        <PureVegMark className="size-3.5 xl:size-4" />
      </span>

      <button
        type="button"
        onClick={() => toggleWishlist(item.id)}
        disabled={wishBusy}
        aria-pressed={wished}
        aria-label={`${wished ? "Remove" : "Add"} ${item.name} ${wished ? "from" : "to"} wishlist`}
        className={`absolute right-2 top-2 z-20 grid size-7 cursor-pointer place-items-center rounded-full border transition-colors after:absolute after:-inset-2.5 xl:right-3 xl:top-3 xl:size-8 ${
          wished
            ? "border-accent/40 bg-tile-coral text-accent"
            : "border-ink/15 bg-white text-ink/80 hover:border-ink/35 hover:text-ink"
        }`}
      >
        <Icon name="heart" className="size-3.5 xl:size-4" filled={wished} />
      </button>

      <button
        type="button"
        onClick={() => openDishDetail(item)}
        aria-label={`View details for ${item.name}`}
        className="relative mx-auto mt-0.5 h-[126px] w-full cursor-pointer overflow-hidden rounded-xl focus-visible:outline-2 sm:h-[130px] lg:h-[132px] xl:h-[172px]"
      >
        <Image
          src={item.imageUrl}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 1024px) 185px, 44vw"
          loading="lazy"
          className="scale-[1.06] object-contain drop-shadow-[0_8px_12px_rgba(42,15,12,0.18)] transition-transform duration-300 ease-out group-hover:scale-[1.12] motion-reduce:transition-none"
        />
      </button>

      <div className="mt-1.5 flex items-end justify-between gap-1.5 px-0.5 pt-1">
        <button
          type="button"
          onClick={() => openDishDetail(item)}
          className="min-w-0 cursor-pointer text-left focus-visible:outline-2"
        >
          <h3 className="whitespace-nowrap font-display text-[13px] font-extrabold leading-tight tracking-[-0.02em] text-ink lg:text-[12.5px] xl:text-[15.5px]">
            {item.name}
          </h3>
          <p className="mt-0.5 text-[10.5px] font-semibold text-body xl:text-[12.5px]">
            {item.price !== null ? `₹${item.price}` : item.isAvailable ? "Price on request" : "Unavailable"}
          </p>
        </button>

        <button
          type="button"
          disabled={!item.isAvailable || cartBusy}
          onClick={() => addToCart(item.id)}
          aria-label={
            item.isAvailable
              ? `Add ${item.name} to cart`
              : `${item.name} is currently unavailable`
          }
          className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full bg-saffron text-[15px] font-extrabold leading-none text-brand shadow-[0_2px_6px_rgb(255_210_51/0.4)] transition-transform duration-200 hover:scale-110 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45 lg:size-[26px] xl:size-8 xl:text-[18px]"
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </li>
  );
}
