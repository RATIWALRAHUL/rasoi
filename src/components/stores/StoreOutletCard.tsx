"use client";

import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import type { StoreOutlet } from "@/data/stores-content";

export function StoreOutletCard({
  outlet,
  isHighlighted,
  onBookTable,
  onFocusOnMap,
}: {
  outlet: StoreOutlet;
  isHighlighted: boolean;
  onBookTable: (outletId: string) => void;
  onFocusOnMap: (outletId: string) => void;
}) {
  return (
    <article
      id={`store-${outlet.slug}`}
      onMouseEnter={() => onFocusOnMap(outlet.id)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover ${
        isHighlighted ? "border-saffron-hover ring-2 ring-saffron/40" : "border-border"
      }`}
    >
      {/* Full-bleed outlet interior photograph */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-tile-sand">
        <Image
          src={outlet.imageUrl}
          alt={outlet.imageAlt}
          width={960}
          height={600}
          sizes="(min-width: 1024px) 520px, (min-width: 768px) 46vw, 94vw"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h2 className="font-display text-lg font-semibold leading-snug text-brand sm:text-xl">
            {outlet.name}
          </h2>

          {/* Open badge & rating */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#e6f4e4] px-3 py-1 text-[11px] font-bold text-[#1b6a30]">
              {outlet.statusBadge}
            </span>

            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-body">
              <Icon name="star" filled className="size-3.5 text-saffron-hover" />
              <strong className="font-bold text-brand">{outlet.rating}</strong>
              <span className="text-muted">{outlet.reviewCountLabel}</span>
            </span>
          </div>

          {/* Contact & Location Meta */}
          <dl className="mt-4 space-y-2 text-[13.5px] leading-relaxed text-body">
            <div className="flex items-start gap-2">
              <Icon name="pin" className="mt-0.5 size-4 shrink-0 text-muted" />
              <dd>{outlet.address}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="phone" className="size-4 shrink-0 text-muted" />
              <dd>
                <a
                  href={`tel:${outlet.phone.replace(/\s+/g, "")}`}
                  className="font-medium text-brand transition-colors hover:underline"
                >
                  {outlet.phone}
                </a>
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="clock" className="size-4 shrink-0 text-muted" />
              <dd>{outlet.hours}</dd>
            </div>
          </dl>

          {/* Amenity tags */}
          <ul className="mt-4 flex flex-wrap items-center gap-1.5" aria-label={`${outlet.shortTitle} amenities`}>
            {outlet.amenities.map((amenity) => (
              <li
                key={amenity}
                className="rounded-full border border-border bg-canvas px-3 py-1 text-[11.5px] font-semibold text-body"
              >
                {amenity}
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onBookTable(outlet.id)}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            <span>Book a Table</span>
            <Icon name="arrow" className="size-3.5 shrink-0 lg:size-4" />
          </button>

          <a
            href={outlet.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-brand bg-transparent px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5"
          >
            <span>Get Directions</span>
            <Icon name="arrow-up-right" className="size-3.5 shrink-0 lg:size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
