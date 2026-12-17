"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PureVegMark } from "@/components/menu/MenuIcons";
import { Icon } from "@/components/ui/Icon";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { formatInr } from "@/lib/menu/pricing";
import type { MenuCategoryId, MenuItem, MenuNavCategory } from "@/lib/menu/types";

type MenuSearchApiResponse = {
  activeCategory: MenuCategoryId;
  query: string;
  suggestions: string[];
  navCategories: MenuNavCategory[];
  items: MenuItem[];
};

const fallbackSuggestions = [
  "Dal Baati Churma",
  "Rajasthani Thali",
  "Shahi Paneer",
  "Gatte ki Sabzi",
  "Pyaaz ki Kachori",
  "Subz Handi Biryani",
];

const fallbackCategories: MenuNavCategory[] = [
  { id: "all", label: "All Menu", icon: "all-menu" },
  { id: "thali", label: "Thali", icon: "thali" },
  { id: "main-course", label: "Main Course", icon: "main-course" },
  { id: "breads", label: "Breads", icon: "breads" },
  { id: "rice-biryani", label: "Rice & Biryani", icon: "rice-biryani" },
  { id: "starters", label: "Starters", icon: "starters" },
  { id: "desserts", label: "Desserts", icon: "desserts" },
  { id: "beverages", label: "Beverages", icon: "beverages" },
];

export function SearchModal({
  open,
  wishlistIds,
  pendingItemIds,
  cartCount,
  onToggleWishlist,
  onAddToCart,
  onOpenDetail,
  onOpenCart,
  onClose,
}: {
  open: boolean;
  wishlistIds: ReadonlySet<string>;
  pendingItemIds: ReadonlySet<string>;
  cartCount: number;
  onToggleWishlist: (itemId: string) => Promise<void>;
  onAddToCart: (itemId: string) => Promise<void>;
  onOpenDetail: (item: MenuItem) => void;
  onOpenCart: () => void;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MenuCategoryId>("all");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>(fallbackSuggestions);
  const [navCategories, setNavCategories] = useState<MenuNavCategory[]>(fallbackCategories);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [hasFetchedOnce, setHasFetchedOnce] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  // Focus input smoothly when dialog opens
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Fetch live matching dishes & autocomplete suggestions from `/api/menu`
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const delay = query.trim() ? 160 : 0;

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== "all") params.set("category", selectedCategory);
        if (query.trim()) params.set("q", query.trim());

        const url = params.toString() ? `/api/menu?${params.toString()}` : "/api/menu";
        const res = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as MenuSearchApiResponse;
        if (controller.signal.aborted) return;

        setItems(data.items ?? []);
        if (data.suggestions?.length) setSuggestions(data.suggestions);
        if (data.navCategories?.length) setNavCategories(data.navCategories);
        setHasFetchedOnce(true);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setFetchError("Unable to fetch live menu results right now.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, selectedCategory, reloadToken]);

  const handleReset = () => {
    setQuery("");
    setSelectedCategory("all");
    inputRef.current?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="search-modal-title"
      onClose={() => onClose()}
      className="jr-modal mb-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[86dvh] sm:w-[calc(100vw-32px)] sm:max-w-[740px] sm:rounded-3xl"
    >
      {/* Modal Header + Search Input */}
      <div className="border-b border-border bg-callout/45 px-5 pb-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-saffron text-brand shadow-card"
            >
              <Icon name="search" className="size-4.5" />
            </span>
            <div>
              <h1
                id="search-modal-title"
                className="font-display text-lg font-semibold leading-tight text-brand sm:text-xl"
              >
                Search Our Menu
              </h1>
              <p className="text-[12px] font-medium text-muted">
                Live dishes, thalis, curries, sweets &amp; drinks from Jaipur Rasoi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand shadow-card transition-colors hover:bg-saffron/35"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>

        {/* Live Search Box */}
        <div className="relative mt-3.5">
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-muted"
          />
          <input
            ref={inputRef}
            id="header-search-input"
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Dal Baati Churma, Shahi Paneer, Thali, Lassi..."
            aria-label="Search dishes by name, category, or flavour"
            className="h-12 w-full rounded-full border border-border bg-surface pl-11 pr-24 text-[14px] font-medium text-brand shadow-card transition-all placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
          />

          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
            {loading && (
              <span
                role="status"
                aria-label="Fetching dishes"
                className="inline-flex items-center gap-1 rounded-full bg-callout px-2.5 py-0.5 text-[10.5px] font-bold text-brand"
              >
                <span className="size-1.5 animate-pulse rounded-full bg-saffron-hover" />
                <span>Live</span>
              </span>
            )}
            {(query || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear search query"
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-canvas px-2.5 text-[11px] font-semibold text-brand transition-colors hover:bg-saffron/45"
              >
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Autocomplete / Quick Suggestions Strip */}
        <div className="mt-3">
          <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted">
            {query.trim() ? "Suggested Matches" : "Popular Searches"}
          </p>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {suggestions.map((suggestion) => {
              const active = query.trim().toLowerCase() === suggestion.toLowerCase();
              return (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setQuery(suggestion);
                    setSelectedCategory("all");
                    inputRef.current?.focus();
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    active
                      ? "border-saffron bg-saffron text-brand shadow-card"
                      : "border-border bg-surface text-body hover:bg-callout/70 hover:text-brand"
                  }`}
                >
                  <span>{suggestion}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Strip */}
        <div
          role="group"
          aria-label="Filter search by category"
          className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          {navCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? "border-brand bg-brand text-white shadow-card"
                    : "border-border bg-surface/85 text-body hover:bg-surface hover:text-brand"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Product Results List */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-2 text-[12.5px] font-semibold text-muted">
          <span aria-live="polite">
            {loading && !hasFetchedOnce
              ? "Loading Jaipur Rasoi menu..."
              : `Showing ${items.length} ${items.length === 1 ? "dish" : "dishes"}${
                  query.trim() ? ` for "${query.trim()}"` : ""
                }`}
          </span>
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="cursor-pointer text-[12px] font-semibold text-brand hover:underline"
            >
              Show all categories
            </button>
          )}
        </div>

        {fetchError ? (
          <div className="rounded-[20px] border border-[#c83e21]/25 bg-[#fdece8] p-5 text-center">
            <p className="font-display text-sm font-extrabold text-[#9b2b14]">{fetchError}</p>
            <button
              type="button"
              onClick={() => setReloadToken((n) => n + 1)}
              className="mt-3 cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-bold text-ink shadow-2xs"
            >
              Retry
            </button>
          </div>
        ) : loading && !hasFetchedOnce ? (
          <ul className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <li
                key={i}
                className="flex animate-pulse items-center gap-3.5 rounded-[18px] border border-ink/8 bg-white p-3"
              >
                <div className="size-16 shrink-0 rounded-xl bg-cream" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/5 rounded bg-cream" />
                  <div className="h-3 w-4/5 rounded bg-cream/80" />
                </div>
                <div className="h-8 w-16 rounded-full bg-cream" />
              </li>
            ))}
          </ul>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
            <p className="font-display text-lg font-semibold text-brand">
              No dishes matched {query.trim() ? `"${query.trim()}"` : "this category"}
            </p>
            <p className="mt-1 text-[14px] text-muted">
              Try searching for Dal Baati, Shahi Paneer, Kachori, Biryani, or clear filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              <span>Show All Dishes</span>
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => {
              const saved = wishlistIds.has(item.id);
              const adding = pendingItemIds.has(`cart:${item.id}`);
              const togglingWish = pendingItemIds.has(`wish:${item.id}`);

              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-card transition-all duration-200 hover:shadow-card-hover sm:flex-nowrap sm:gap-4 sm:p-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    aria-label={`Inspect ${item.name}`}
                    className="grid size-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl bg-callout/45 p-1.5 sm:size-[72px]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      width={72}
                      height={72}
                      sizes="72px"
                      className="size-full object-contain drop-shadow-[0_4px_8px_rgba(45,22,18,0.14)]"
                    />
                  </button>

                  <div className="min-w-[min(100%,9rem)] flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <PureVegMark />
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="min-w-0 cursor-pointer text-left font-display text-[15px] sm:truncate font-semibold text-brand hover:underline"
                      >
                        {item.name}
                      </button>
                      {!item.isAvailable && (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#fdece8] px-2 py-0.5 text-[10px] font-bold text-[#9b2b14]">
                          Sold out
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 line-clamp-1 text-[12.5px] text-body sm:line-clamp-2">
                      {item.description}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="font-display text-[14px] font-bold text-brand">
                        {item.price !== null ? formatInr(item.price) : "Price on request"}
                      </span>
                      <span className="whitespace-nowrap rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                        {item.categoryId.replace("-", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto">
                    <button
                      type="button"
                      disabled={togglingWish}
                      onClick={() => void onToggleWishlist(item.id)}
                      aria-pressed={saved}
                      aria-label={`${saved ? "Remove" : "Save"} ${item.name} to wishlist`}
                      className="grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                    >
                      <Icon
                        name="heart"
                        filled={saved}
                        className={`size-4 ${saved ? "text-accent" : ""}`}
                      />
                    </button>

                    <button
                      type="button"
                      disabled={!item.isAvailable || adding}
                      onClick={() => void onAddToCart(item.id)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full bg-saffron px-4 text-[12.5px] font-semibold text-brand transition-colors hover:bg-saffron-hover disabled:cursor-not-allowed disabled:opacity-45 sm:px-5"
                    >
                      {adding ? (
                        <span>Adding...</span>
                      ) : !item.isAvailable ? (
                        <span>Unavailable</span>
                      ) : (
                        <>
                          <Icon name="plus" className="size-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Modal Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-canvas px-5 py-3.5 sm:px-6">
        <Link
          href="/menu"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand transition-colors hover:underline"
        >
          <span>View Full Menu</span>
          <Icon name="arrow" className="size-3.5" />
        </Link>

        {cartCount > 0 && (
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-cocoa"
          >
            <Icon name="cart" className="size-3.5" />
            <span>View Cart ({cartCount})</span>
          </button>
        )}
      </div>
    </dialog>
  );
}
