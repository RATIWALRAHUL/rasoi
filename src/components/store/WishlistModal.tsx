"use client";

import Image from "next/image";
import Link from "next/link";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { HeroYellowShape } from "@/components/ui/AccentArtwork";
import { Icon } from "@/components/ui/Icon";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { formatInr } from "@/lib/menu/pricing";
import type { MenuItem } from "@/lib/menu/types";

const cardTones = [
  "bg-tile-peach",
  "bg-tile-butter",
  "bg-tile-sky",
  "bg-tile-rose",
  "bg-tile-sage",
];

export function WishlistModal({
  open,
  items,
  pendingItemIds,
  onToggleWishlist,
  onAddToCart,
  onOpenDetail,
  onClose,
}: {
  open: boolean;
  items: MenuItem[];
  pendingItemIds: ReadonlySet<string>;
  onToggleWishlist: (itemId: string) => Promise<void>;
  onAddToCart: (itemId: string) => Promise<void>;
  onOpenDetail: (item: MenuItem) => void;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="wishlist-modal-title"
      onClose={() => onClose()}
      className="jr-modal mb-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[88dvh] sm:w-[calc(100vw-32px)] sm:max-w-[660px] sm:rounded-3xl"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-callout/45 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-tile-coral text-accent shadow-card"
          >
            <Icon name="heart" filled className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                id="wishlist-modal-title"
                className="font-display text-lg font-semibold leading-tight text-brand sm:text-xl"
              >
                My Favourite Dishes
              </h1>
              <span className="inline-flex items-center rounded-full bg-saffron px-2.5 py-0.5 text-[11.5px] font-bold text-brand">
                {items.length}
              </span>
            </div>
            <p className="text-[12.5px] font-medium text-muted">
              {items.length === 0
                ? "Tap the heart on any dish to save favourites"
                : `${items.length} saved ${items.length === 1 ? "dish" : "dishes"} ready to add`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close wishlist modal"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand shadow-card transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-3 py-7 text-center">
            <div className="relative grid size-36 place-items-center">
              <HeroYellowShape className="absolute inset-1 size-[90%] text-saffron/55" />
              <Image
                src="/images/hero/rajasthani-thali.webp"
                alt="Traditional Jaipur Rasoi Rajasthani Thali illustration"
                width={320}
                height={240}
                sizes="144px"
                className="relative z-10 size-[92%] object-contain drop-shadow-[0_10px_16px_rgba(45,22,18,0.18)]"
              />
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold text-brand">
              Your Wishlist is Empty!
            </h2>
            <p className="mt-1.5 max-w-[340px] text-[15px] leading-[1.65] text-body">
              Save your favourite Rajasthani dishes here and enjoy them anytime.
            </p>
            <Link
              href="/menu"
              onClick={() => dialogRef.current?.close()}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              <span>Explore Our Menu</span>
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {items.map((item, idx) => {
              const wishBusy = pendingItemIds.has(`wish:${item.id}`);
              const cartBusy = pendingItemIds.has(`cart:${item.id}`);
              const priceLabel =
                item.price !== null
                  ? formatInr(item.price)
                  : item.isAvailable
                    ? "Price on request"
                    : "Unavailable";

              return (
                <li
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <div className="flex items-center gap-3 sm:block">
                    {/* Food Image Stage */}
                    <div
                      className={`relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl p-2 sm:h-36 sm:w-full ${cardTones[idx % cardTones.length]}`}
                    >
                      <span
                        title="Pure Vegetarian"
                        aria-label="Pure Vegetarian"
                        className="absolute left-2 top-2 z-10 inline-flex items-center"
                      >
                        <PureVegMark className="size-3.5" />
                      </span>

                      <button
                        type="button"
                        disabled={wishBusy}
                        onClick={() => void onToggleWishlist(item.id)}
                        aria-label={`Remove ${item.name} from favourites`}
                        className="absolute right-2 top-2 z-10 grid size-7 cursor-pointer place-items-center rounded-full border border-accent/35 bg-surface text-accent shadow-card transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Icon name="heart" filled className="size-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          dialogRef.current?.close();
                          onOpenDetail(item);
                        }}
                        aria-label={`Inspect ${item.name}`}
                        className="relative size-full cursor-pointer"
                      >
                        <Image
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          fill
                          sizes="(min-width: 640px) 260px, 110px"
                          className="object-contain drop-shadow-[0_6px_12px_rgba(45,22,18,0.18)] transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    </div>

                    {/* Dish Details + Add Action */}
                    <div className="min-w-0 flex-1 sm:mt-3">
                      <button
                        type="button"
                        onClick={() => {
                          dialogRef.current?.close();
                          onOpenDetail(item);
                        }}
                        className="block w-full cursor-pointer text-left"
                      >
                        <h2 className="truncate font-display text-[15px] font-semibold leading-tight text-brand">
                          {item.name}
                        </h2>
                        <p className="mt-0.5 text-[12.5px] font-semibold text-brand/80">{priceLabel}</p>
                      </button>

                      <button
                        type="button"
                        disabled={!item.isAvailable || cartBusy}
                        onClick={() => void onAddToCart(item.id)}
                        className="mt-2.5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Icon name="cart" className="size-3.5" />
                        <span>
                          {cartBusy ? "Adding..." : item.isAvailable ? "Add to Cart" : "Unavailable"}
                        </span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer sticky action when items are present */}
      {items.length > 0 && (
        <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-border bg-canvas px-5 py-3.5 sm:px-6">
          <Link
            href="/menu"
            onClick={() => dialogRef.current?.close()}
            className="text-xs font-semibold text-brand underline-offset-2 hover:underline"
          >
            Browse More Dishes
          </Link>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-5 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
          >
            Continue Shopping
          </button>
        </div>
      )}
    </dialog>
  );
}
