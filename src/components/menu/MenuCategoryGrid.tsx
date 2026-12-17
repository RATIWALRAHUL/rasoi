"use client";

import Image from "next/image";
import { MenuCategoryCard } from "@/components/menu/MenuCategoryCard";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { useStore } from "@/components/providers/StoreProvider";
import { Squiggle } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { MenuCategoryCardData, MenuCategoryId, MenuItem } from "@/lib/menu/types";

function FilteredDishCard({ item }: { item: MenuItem }) {
  const { wishlistIds, pendingItemIds, toggleWishlist, addToCart, openDishDetail } = useStore();
  const wished = wishlistIds.has(item.id);
  const busy = pendingItemIds.has(`cart:${item.id}`);

  return (
    <li className="group relative flex flex-col justify-between rounded-[18px] border border-ink/[0.06] bg-white p-3.5 shadow-[0_4px_14px_rgb(42_15_12/0.06)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgb(42_15_12/0.11)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <PureVegMark className="size-3.5 shrink-0" />
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              item.isAvailable ? "bg-[#e7f2de] text-[#285921]" : "bg-[#fbe5de] text-accent"
            }`}
          >
            {item.isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(item.id)}
          aria-pressed={wished}
          aria-label={`${wished ? "Remove" : "Add"} ${item.name} ${wished ? "from" : "to"} wishlist`}
          className={`relative grid size-7 cursor-pointer place-items-center rounded-full border transition-colors after:absolute after:-inset-2.5 ${
            wished
              ? "border-accent/40 bg-tile-coral text-accent"
              : "border-ink/15 bg-white text-ink/80 hover:border-ink/35"
          }`}
        >
          <Icon name="heart" className="size-3.5" filled={wished} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => openDishDetail(item)}
        aria-label={`View ${item.name} details`}
        className="relative mx-auto my-2 h-32 w-full cursor-pointer"
      >
        <Image
          src={item.imageUrl}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1024px) 220px, 46vw"
          loading="lazy"
          className="object-contain drop-shadow-[0_6px_12px_rgba(42,15,12,0.16)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        />
      </button>

      <div>
        <button
          type="button"
          onClick={() => openDishDetail(item)}
          className="w-full cursor-pointer text-left"
        >
          <h3 className="font-display text-[17px] font-extrabold leading-tight text-ink">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-body">
            {item.description}
          </p>
        </button>

        <div className="mt-3 flex items-center justify-between border-t border-ink/8 pt-2.5">
          <span className="text-xs font-bold text-ink">
            {item.price !== null ? `₹${item.price}` : "Price on request"}
          </span>
          <button
            type="button"
            disabled={!item.isAvailable || busy}
            onClick={() => addToCart(item.id)}
            aria-label={item.isAvailable ? `Add ${item.name} to cart` : `${item.name} unavailable`}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-saffron px-3.5 py-1.5 text-[11.5px] font-bold text-brand shadow-[0_2px_6px_rgb(255_210_51/0.35)] hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>{item.isAvailable ? "Add" : "Unavailable"}</span>
            {item.isAvailable && <span aria-hidden="true">+</span>}
          </button>
        </div>
      </div>
    </li>
  );
}

export function MenuCategoryGrid({
  cards,
  filteredItems,
  activeCategory,
  activeCategoryLabel,
  showFullCatalog,
  onSelectCard,
  onToggleFullMenu,
  onResetCategory,
}: {
  cards: MenuCategoryCardData[];
  filteredItems: MenuItem[];
  activeCategory: MenuCategoryId;
  activeCategoryLabel: string;
  showFullCatalog: boolean;
  onSelectCard: (card: MenuCategoryCardData) => void;
  onToggleFullMenu: () => void;
  onResetCategory: () => void;
}) {
  const showDishesGrid = activeCategory !== "all" || showFullCatalog;

  return (
    <section id="categories" className="py-2 lg:py-2 xl:py-6">
      <Container>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 xl:mb-5">
          <div>
            <h2 className="font-display text-[26px] font-extrabold leading-[0.98] tracking-[-0.02em] text-ink lg:text-[31px] xl:text-[36px]">
              {activeCategory !== "all" ? `${activeCategoryLabel} Dishes` : showFullCatalog ? "Full Menu" : "Menu Categories"}
            </h2>
            <Squiggle className="ml-[118px] mt-1 w-[50px] lg:ml-[144px] xl:ml-[166px]" />
          </div>

          {showDishesGrid ? (
            <button
              type="button"
              onClick={onResetCategory}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[11.5px] font-bold text-ink shadow-[0_2px_8px_rgb(42_15_12/0.07)] hover:bg-sun/35 xl:text-[14px]"
            >
              <span>All Categories</span>
              <Icon name="arrow" className="size-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleFullMenu}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-[12px] font-bold text-ink transition-transform hover:translate-x-0.5 xl:text-[15px]"
            >
              <span>View Full Menu</span>
              <Icon name="arrow" className="size-3.5 xl:size-4" />
            </button>
          )}
        </div>
      </Container>

      {showDishesGrid ? (
        <Container>
          {filteredItems.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6">
              {filteredItems.map((item) => (
                <FilteredDishCard key={item.id} item={item} />
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-body">
              No dishes currently listed in {activeCategoryLabel}.
            </p>
          )}
        </Container>
      ) : (
        <Container>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 xl:gap-6">
            {cards.map((card, i) => (
              <MenuCategoryCard key={card.id} card={card} index={i} onSelect={() => onSelectCard(card)} />
            ))}
          </div>
        </Container>
      )}
    </section>
  );
}
