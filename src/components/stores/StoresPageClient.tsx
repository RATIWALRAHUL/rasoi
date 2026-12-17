"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { StoreLocatorMap } from "@/components/stores/StoreLocatorMap";
import { StoreOutletCard } from "@/components/stores/StoreOutletCard";
import {
  TableReservationModal,
  type BookingKind,
} from "@/components/stores/TableReservationModal";
import { HawaMahalArtwork } from "@/components/ui/AccentArtwork";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import {
  storeFilterOptions,
  storeOutlets,
  storesPageCopy,
  type StoreFilterId,
  type StoreOutlet,
} from "@/data/stores-content";

export function StoresPageClient({
  initialOutlets = storeOutlets,
}: {
  initialOutlets?: StoreOutlet[];
}) {
  const { user } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [activeFilter, setActiveFilter] = useState<StoreFilterId>("all");
  const [selectedOutletId, setSelectedOutletId] = useState<string>(
    initialOutlets[0]?.id ?? storeOutlets[0].id,
  );
  const [hasHighlightedOutlet, setHasHighlightedOutlet] = useState(false);

  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    sessionKey: number;
    outletId: string;
    kind: BookingKind;
  }>({
    open: false,
    sessionKey: 0,
    outletId: initialOutlets[0]?.id ?? storeOutlets[0].id,
    kind: "table",
  });

  const filteredOutlets = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return initialOutlets.filter((outlet) => {
      const matchesFilter = activeFilter === "all" || outlet.filters.includes(activeFilter);
      if (!matchesFilter) return false;
      if (!q) return true;
      const haystack = [
        outlet.name,
        outlet.address,
        outlet.pincode,
        ...outlet.amenities,
        ...outlet.searchKeywords,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [searchInput, activeFilter, initialOutlets]);

  const effectiveSelectedId = useMemo(() => {
    if (filteredOutlets.some((o) => o.id === selectedOutletId)) {
      return selectedOutletId;
    }
    return filteredOutlets[0]?.id ?? initialOutlets[0]?.id ?? storeOutlets[0].id;
  }, [filteredOutlets, initialOutlets, selectedOutletId]);

  const openBooking = (outletId: string, kind: BookingKind = "table") => {
    setBookingModal((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      outletId,
      kind,
    }));
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (filteredOutlets[0]) {
      setSelectedOutletId(filteredOutlets[0].id);
    }
  };

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-[13px] font-medium text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="text-brand/80 transition-colors hover:text-brand hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li aria-current="page" className="font-semibold text-brand">
              Our Stores
            </li>
          </ol>
        </nav>

        {/* Hero Heading & Subtitle */}
        <div className="mt-3 max-w-2xl">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
            {storesPageCopy.heading}
          </h1>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-body sm:text-base">
            {storesPageCopy.subtitle}
          </p>
        </div>

        {/* Store Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search Jaipur Rasoi outlets"
          className="mt-6 flex h-12 max-w-xl items-center gap-2 rounded-full border border-border bg-surface p-1 shadow-card transition-all duration-200 focus-within:ring-2 focus-within:ring-saffron"
        >
          <Icon name="search" className="ml-3.5 size-4.5 shrink-0 text-muted" />
          <input
            id="store-search-input"
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={storesPageCopy.searchPlaceholder}
            aria-label="Search stores by area, pincode or landmark"
            className="min-w-0 flex-1 bg-transparent px-1 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear store search"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-brand"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            {storesPageCopy.searchButtonLabel}
          </button>
        </form>

        {/* Filter Pills */}
        <div
          role="group"
          aria-label="Filter outlets by dining service"
          className="mt-5 flex flex-wrap items-center gap-2.5"
        >
          {storeFilterOptions.map((opt) => {
            const active = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(opt.id)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? "border-saffron bg-saffron text-brand shadow-card"
                    : "border-border bg-surface text-body hover:border-brand/25 hover:bg-callout/45 hover:text-brand"
                }`}
              >
                {opt.id === "all" ? `All Locations (${initialOutlets.length})` : opt.label}
              </button>
            );
          })}
        </div>

        {/* Store Cards Grid */}
        <section aria-label="Jaipur Rasoi outlet directory" className="mt-8">
          {filteredOutlets.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
              <p className="font-display text-lg font-semibold text-brand">
                No Jaipur Rasoi outlets matched your filter
              </p>
              <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">
                We currently welcome guests in Malviya Nagar (302017) and Vaishali Nagar (302021).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setActiveFilter("all");
                }}
                className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                Show All Locations
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredOutlets.map((outlet) => (
                <StoreOutletCard
                  key={outlet.id}
                  outlet={outlet}
                  isHighlighted={hasHighlightedOutlet && effectiveSelectedId === outlet.id && filteredOutlets.length > 1}
                  onBookTable={(id) => openBooking(id, "table")}
                  onFocusOnMap={(id) => {
                    setSelectedOutletId(id);
                    setHasHighlightedOutlet(true);
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* Find Us on the Map */}
        <StoreLocatorMap
          outlets={initialOutlets}
          selectedOutletId={effectiveSelectedId}
          onSelectOutlet={(id) => {
            setSelectedOutletId(id);
            setHasHighlightedOutlet(true);
          }}
          onBookTable={(id) => openBooking(id, "table")}
        />

        {/* Royal Dark-Brown Banquet & Table Reservation Banner */}
        <section
          aria-labelledby="banquet-banner-heading"
          className="relative mt-12 overflow-hidden rounded-3xl bg-brand px-6 py-8 text-white shadow-card md:mt-16 md:px-10 md:py-11"
        >
          <div className="relative z-10 max-w-xl">
            <h2
              id="banquet-banner-heading"
              className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl"
            >
              {storesPageCopy.banquetBanner.heading}
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.65] text-white/80 sm:text-base">
              {storesPageCopy.banquetBanner.subtitle}
            </p>
            <button
              type="button"
              onClick={() => openBooking("vaishali-nagar", "banquet")}
              className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              <span>{storesPageCopy.banquetBanner.ctaLabel}</span>
              <Icon name="arrow" className="size-4" />
            </button>
          </div>

          <HawaMahalArtwork className="pointer-events-none absolute -bottom-1 right-2 h-[120px] w-auto text-saffron/25 sm:right-6 sm:h-[168px] xl:right-8 xl:h-[190px]" />
        </section>
      </Container>

      <TableReservationModal
        open={bookingModal.open}
        sessionKey={bookingModal.sessionKey}
        outlets={initialOutlets}
        initialOutletId={bookingModal.outletId}
        initialKind={bookingModal.kind}
        defaultName={user?.fullName ?? ""}
        defaultPhone={user?.mobile ?? ""}
        onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
      />
    </main>
  );
}
