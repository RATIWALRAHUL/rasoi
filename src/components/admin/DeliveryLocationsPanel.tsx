"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { DbOrder, DbStore } from "@/lib/backend/types";

/** Home-delivery orders that are still on their way; Delivered/Cancelled drop out automatically. */
export function activeDeliveries(orders: DbOrder[]): DbOrder[] {
  return orders.filter(
    (o) => o.fulfillmentType === "delivery" && o.status !== "Delivered" && o.status !== "Cancelled",
  );
}

export function DeliveryLocationsPanel({
  orders,
  stores,
}: {
  orders: DbOrder[];
  stores: DbStore[];
}) {
  const deliveries = activeDeliveries(orders);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = deliveries.find((o) => o.id === selectedId) ?? deliveries[0];

  if (deliveries.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-card">
        <Icon name="bike" className="mx-auto size-8 text-muted" />
        <h2 className="mt-3 font-display text-lg font-semibold text-brand">No active deliveries</h2>
        <p className="mt-1 text-[13px] text-muted">
          Delivered orders are removed from here automatically. New delivery orders appear as soon
          as they are placed.
        </p>
      </div>
    );
  }

  const storeOf = (o: DbOrder) => stores.find((s) => s.id === o.storeId);
  const mapSrc = (o: DbOrder) =>
    `https://www.google.com/maps?q=${encodeURIComponent(o.deliveryAddress)}&output=embed`;
  const directionsHref = (o: DbOrder) => {
    const origin = storeOf(o)?.address;
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.deliveryAddress)}${
      origin ? `&origin=${encodeURIComponent(origin)}` : ""
    }`;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-brand">
          Active Deliveries ({deliveries.length})
        </h2>
        <p className="text-[13px] text-muted">
          Only orders still on their way are listed. They disappear once marked Delivered.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <ul className="space-y-3">
          {deliveries.map((o) => {
            const active = o.id === selected?.id;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(o.id)}
                  aria-pressed={active}
                  className={`w-full cursor-pointer rounded-2xl border bg-surface p-4 text-left shadow-card transition-colors ${
                    active ? "border-saffron-hover ring-2 ring-saffron" : "border-border hover:bg-canvas"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15px] font-semibold text-brand">
                      #{o.orderNumber.replace(/^#/, "")} — {o.customerName}
                    </span>
                    <span className="shrink-0 rounded-full bg-callout px-2.5 py-0.5 text-[11px] font-bold text-brand">
                      {o.status}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-muted">
                    <Icon name="pin" className="mt-0.5 size-3.5 shrink-0" />
                    <span>{o.deliveryAddress}</span>
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-brand">
                    {o.riderDetails
                      ? `${o.riderDetails.name} · ETA ${o.riderDetails.etaMins} min`
                      : "Rider not assigned yet"}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>

        {selected && (
          <section
            aria-label={`Delivery location for order ${selected.orderNumber}`}
            className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
          >
            <iframe
              key={selected.id}
              title={`Map for ${selected.deliveryAddress}`}
              src={mapSrc(selected)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[340px] w-full border-0"
            />
            <div className="space-y-2 p-5 text-[13px] text-muted">
              <p>
                <span className="font-semibold text-brand">From:</span>{" "}
                {storeOf(selected)?.name ?? "Jaipur Rasoi outlet"}
              </p>
              <p>
                <span className="font-semibold text-brand">To:</span> {selected.deliveryAddress}
              </p>
              <p>
                <span className="font-semibold text-brand">Customer:</span> {selected.customerName} ·{" "}
                {selected.customerPhone}
              </p>
              {selected.riderDetails && (
                <p>
                  <span className="font-semibold text-brand">Rider:</span> {selected.riderDetails.name} ·{" "}
                  {selected.riderDetails.phone}
                </p>
              )}
              <Link
                href={directionsHref(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand hover:bg-saffron-hover"
              >
                <span>Open route in Google Maps</span>
                <Icon name="arrow-up-right" className="size-3.5" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
