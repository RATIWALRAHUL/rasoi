"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { DbOrder, OrderStage } from "@/lib/backend/types";

const STAGE_SEQUENCE: OrderStage[] = [
  "Order Confirmed",
  "Preparing in Kitchen",
  "Out for Delivery",
  "Delivered",
];

function nextStageOf(current: OrderStage): OrderStage | null {
  const idx = STAGE_SEQUENCE.indexOf(current);
  if (idx === -1 || idx >= STAGE_SEQUENCE.length - 1) return null;
  return STAGE_SEQUENCE[idx + 1];
}

export function LiveOrdersPanel({
  orders,
  onOrderUpdated,
}: {
  orders: DbOrder[];
  onOrderUpdated: (updated: DbOrder) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [riderDrafts, setRiderDrafts] = useState<
    Record<string, { name: string; phone: string; etaMins: string }>
  >({});

  const visibleOrders = orders.filter((o) =>
    statusFilter === "all" ? true : o.status === statusFilter,
  );

  const getRiderDraft = (order: DbOrder) =>
    riderDrafts[order.id] ?? {
      name: order.riderDetails?.name ?? "Mukesh Singh",
      phone: order.riderDetails?.phone ?? "+91 98210 44120",
      etaMins: String(order.riderDetails?.etaMins ?? 15),
    };

  const updateOrderStatus = async (
    order: DbOrder,
    nextStatus: OrderStage,
    note?: string,
  ) => {
    setSavingId(order.id);
    setFeedback(null);
    const rider = getRiderDraft(order);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          note: note ?? `Updated to ${nextStatus} from Admin Desk`,
          riderDetails: {
            name: rider.name.trim() || "Mukesh Singh",
            phone: rider.phone.trim() || "+91 98210 44120",
            etaMins: Math.max(0, Number.parseInt(rider.etaMins, 10) || 12),
          },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: DbOrder; error?: string };
      if (!res.ok || !data.order) {
        setFeedback(data.error ?? "Unable to update order status.");
        return;
      }
      onOrderUpdated(data.order);
      const displayNo = data.order.orderNumber.startsWith("#")
        ? data.order.orderNumber
        : `#${data.order.orderNumber}`;
      setFeedback(`Updated ${displayNo} to "${data.order.status}".`);
    } catch {
      setFeedback("Network error updating order.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", ...STAGE_SEQUENCE, "Cancelled"].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                  active
                    ? "border-saffron bg-saffron text-brand shadow-card"
                    : "border-border bg-surface text-body hover:bg-callout/45 hover:text-brand"
                }`}
              >
                {st === "all" ? `All Orders (${orders.length})` : st}
              </button>
            );
          })}
        </div>

        {feedback && (
          <p
            role="status"
            className="rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12px] font-semibold text-[#1d6b34]"
          >
            {feedback}
          </p>
        )}
      </div>

      <div className="space-y-5">
        {visibleOrders.map((order) => {
          const nextStage = nextStageOf(order.status);
          const rider = getRiderDraft(order);
          const isBusy = savingId === order.id;

          return (
            <article
              key={order.id}
              className="rounded-2xl border border-border bg-surface p-6 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-lg font-semibold text-brand">
                      #{order.orderNumber.replace(/^#/, "")} — {order.customerName}
                    </h3>
                    <span className="rounded-full bg-callout px-3 py-1 text-[11.5px] font-bold text-brand">
                      {order.status}
                    </span>
                    <span className="rounded-full border border-border bg-canvas px-3 py-1 text-[11px] font-semibold text-muted">
                      {order.paymentMethod} · ₹{order.totalINR}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {order.customerPhone} · {order.deliveryAddress}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/tracking/${encodeURIComponent(order.orderNumber.replace(/^#/, ""))}`}
                    target="_blank"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-[12.5px] font-semibold text-brand hover:bg-canvas"
                  >
                    <span>Customer View</span>
                    <Icon name="arrow-up-right" className="size-3.5" />
                  </Link>
                  {nextStage && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void updateOrderStatus(order, nextStage)}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand transition-colors hover:bg-saffron-hover disabled:opacity-60"
                    >
                      <span>{isBusy ? "Updating..." : `Advance -> ${nextStage}`}</span>
                      <Icon name="arrow" className="size-3.5" />
                    </button>
                  )}
                  {order.status !== "Cancelled" && order.status !== "Delivered" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void updateOrderStatus(order, "Cancelled", "Cancelled by Jaipur Rasoi Desk")
                      }
                      className="h-10 cursor-pointer rounded-full border border-[#c83e21]/30 px-4 text-[12px] font-semibold text-[#9b2b14] hover:bg-[#fdece8]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Items Strip */}
              <ul className="mt-4 flex flex-wrap gap-2">
                {order.items.map((it) => (
                  <li
                    key={`${order.id}-${it.menuItemId}`}
                    className="flex items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-1.5 text-[12px] font-semibold text-brand"
                  >
                    <Image
                      src={it.imageUrl}
                      alt={it.title}
                      width={24}
                      height={24}
                      className="size-6 rounded-lg bg-surface object-contain"
                    />
                    <span>
                      {it.qty}x {it.title}
                    </span>
                  </li>
                ))}
              </ul>

              {/* One-Click Stages + Rider Controls */}
              <div className="mt-4 grid gap-4 border-t border-border pt-4 lg:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <p className="mb-2 text-[11.5px] font-bold uppercase tracking-wider text-muted">
                    Timeline Stages (Click to Set)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STAGE_SEQUENCE.map((st) => {
                      const active = order.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={isBusy}
                          onClick={() => void updateOrderStatus(order, st)}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                            active
                              ? "border-brand bg-brand text-white"
                              : "border-border bg-canvas text-brand hover:bg-callout"
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                  <ol className="mt-3 space-y-1 text-[11.5px] text-muted">
                    {order.timeline.map((entry, idx) => (
                      <li key={`${entry.stage}-${idx}`}>
                        <strong className="text-brand">{entry.stage}</strong> · {entry.note} (
                        {new Date(entry.timestamp).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        )
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Delivery Rider Controller */}
                <div className="rounded-xl border border-border bg-canvas p-4">
                  <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted">
                    Assigned Delivery Rider
                  </p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      aria-label={`Rider name for ${order.orderNumber}`}
                      value={rider.name}
                      onChange={(e) =>
                        setRiderDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...rider, name: e.target.value },
                        }))
                      }
                      placeholder="Rider name"
                      className="h-10 rounded-xl border border-border bg-surface px-3 text-[12.5px] text-brand"
                    />
                    <input
                      type="text"
                      aria-label={`Rider phone for ${order.orderNumber}`}
                      value={rider.phone}
                      onChange={(e) =>
                        setRiderDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...rider, phone: e.target.value },
                        }))
                      }
                      placeholder="Rider mobile"
                      className="h-10 rounded-xl border border-border bg-surface px-3 text-[12.5px] text-brand"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={120}
                        aria-label={`Rider ETA minutes for ${order.orderNumber}`}
                        value={rider.etaMins}
                        onChange={(e) =>
                          setRiderDrafts((prev) => ({
                            ...prev,
                            [order.id]: { ...rider, etaMins: e.target.value },
                          }))
                        }
                        className="h-10 w-20 rounded-xl border border-border bg-surface px-3 text-[12.5px] text-brand"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void updateOrderStatus(order, order.status, "Rider details updated")}
                        className="h-10 flex-1 cursor-pointer rounded-full bg-brand px-3 text-[11.5px] font-semibold text-white hover:bg-cocoa"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
