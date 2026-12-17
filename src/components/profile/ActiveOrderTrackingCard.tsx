"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProfileRouteMap } from "@/components/profile/ProfileRouteMap";
import { Icon } from "@/components/ui/Icon";
import { defaultProfileData, type TimelineStage } from "@/data/profile-content";
import type { DbOrder, OrderStage } from "@/lib/backend/types";

const ORDER_STAGES: OrderStage[] = [
  "Order Confirmed",
  "Preparing in Kitchen",
  "Out for Delivery",
  "Delivered",
];

function formatTimelineTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function buildLiveView(live: DbOrder) {
  const currentIdx = ORDER_STAGES.indexOf(live.status);
  const timeline: TimelineStage[] = ORDER_STAGES.map((stage, idx) => {
    const matched = live.timeline.find((entry) => entry.stage === stage);
    const timeStr = matched ? formatTimelineTime(matched.timestamp) : "";

    let state: TimelineStage["state"] = "upcoming";
    if (live.status === "Delivered") {
      state = "completed";
    } else if (live.status === "Cancelled") {
      state = idx === 0 ? "completed" : "upcoming";
    } else if (idx < currentIdx) {
      state = "completed";
    } else if (idx === currentIdx) {
      state = "active";
    }

    let subtitle = matched?.note || (timeStr || "Pending");
    if (stage === "Out for Delivery" && live.riderDetails && state === "active") {
      subtitle = `On the way • Rider: ${live.riderDetails.name} (${live.riderDetails.phone})`;
    } else if (stage === "Delivered" && state === "upcoming") {
      const eta = live.riderDetails?.etaMins ?? 18;
      subtitle = `Estimated ${eta} mins`;
    } else if (matched && timeStr) {
      subtitle = timeStr;
    }

    return {
      id: stage.toLowerCase().replace(/\s+/g, "-"),
      title: stage,
      subtitle,
      state,
    };
  });

  const statusPill =
    live.status === "Delivered"
      ? "Delivered"
      : live.status === "Cancelled"
        ? "Cancelled"
        : live.status === "Out for Delivery" && live.riderDetails
          ? `In Transit • ${live.riderDetails.etaMins} mins away`
          : live.status;

  return {
    orderNumber: live.orderNumber.startsWith("#") ? live.orderNumber : `#${live.orderNumber}`,
    statusPill,
    riderInfo: live.riderDetails
      ? `${live.riderDetails.name} (${live.riderDetails.phone})`
      : defaultProfileData.activeOrder.riderInfo,
    destinationLabel: live.deliveryAddress.split(",")[0] || defaultProfileData.activeOrder.destinationLabel,
    items: live.items.map((it) => ({
      name: `${it.qty}x ${it.title}`,
      imageUrl: it.imageUrl,
    })),
    timeline,
  };
}

export function ActiveOrderTrackingCard({
  orderNumber = "JR-84922",
}: {
  orderNumber?: string;
}) {
  const [liveOrder, setLiveOrder] = useState<DbOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const cleanedNumber = orderNumber.replace(/^#/, "");

  useEffect(() => {
    let active = true;
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(cleanedNumber)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; order?: DbOrder };
        if (active && data.ok && data.order) {
          setLiveOrder(data.order);
        }
      } catch {
        // Keep seeded fallback activeOrder
      }
    };

    void fetchOrder();
    const timer = window.setInterval(fetchOrder, 8000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [cleanedNumber]);

  const activeOrder = liveOrder ? buildLiveView(liveOrder) : defaultProfileData.activeOrder;

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(activeOrder.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="active-order-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="active-order-heading" className="font-display text-2xl font-bold text-brand">
            Active Order Tracking
          </h2>
          <p className="mt-1 text-[15px] leading-[1.65] text-muted">Live Order Timeline</p>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyOrder()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-[12px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
        >
          <Icon name={copied ? "check" : "receipt"} className="size-3.5 text-brand" />
          <span>{copied ? "Copied ID" : `Copy ${activeOrder.orderNumber}`}</span>
        </button>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-200 hover:shadow-card-hover">
        {/* Order Header & Status Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border pb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-brand">
              Active Order — {activeOrder.orderNumber}
            </h3>
            <p className="mt-0.5 text-[12.5px] font-medium text-muted">Items being delivered:</p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-hover/40 bg-callout px-3.5 py-1.5 text-[12px] font-bold text-brand">
            <Icon name="bike" className="size-3.5 text-brand" />
            <span>{activeOrder.statusPill}</span>
          </span>
        </div>

        {/* Item Thumbnails Strip */}
        <ul className="mt-4 flex flex-wrap items-center gap-2.5">
          {activeOrder.items.map((item) => (
            <li
              key={item.name}
              className="flex items-center gap-2 rounded-xl border border-border bg-canvas px-3 py-2"
            >
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={32}
                height={32}
                className="size-7 shrink-0 rounded-xl bg-surface object-contain p-0.5"
              />
              <span className="text-[12.5px] font-semibold text-brand">{item.name}</span>
            </li>
          ))}
        </ul>

        {/* Live Timeline & Embedded Jaipur Route Map */}
        <div className="mt-5 grid items-center gap-6 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <ol aria-label="Order progress stages" className="space-y-1">
              {activeOrder.timeline.map((step, idx) => {
                const isLast = idx === activeOrder.timeline.length - 1;
                return (
                  <li key={step.id} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-[13px] top-7 w-0.5 ${
                          step.state === "completed" ? "bg-[#2e8540]" : "bg-border"
                        }`}
                      />
                    )}

                    <div className="relative z-10 mt-1 shrink-0">
                      {step.state === "completed" ? (
                        <span className="grid size-7 place-items-center rounded-full bg-[#2e8540] text-white">
                          <Icon name="check" className="size-3.5" />
                        </span>
                      ) : step.state === "active" ? (
                        <span className="grid size-7 place-items-center rounded-full bg-saffron text-brand shadow-card">
                          <Icon name="bike" className="size-4" />
                        </span>
                      ) : (
                        <span className="grid size-7 place-items-center rounded-full bg-surface">
                          <span className="size-2.5 rounded-full bg-brand/20" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`min-w-0 flex-1 pb-2.5 ${
                        step.state === "active"
                          ? "rounded-xl bg-callout px-3.5 py-2.5"
                          : "px-1 py-0.5"
                      }`}
                    >
                      <p
                        className={`text-[14px] font-semibold leading-snug ${
                          step.state === "upcoming" ? "text-muted" : "text-brand"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[12px] font-medium text-muted">{step.subtitle}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Quick Support / Rider Call Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
              <a
                href="tel:+919821000000"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                <Icon name="phone" className="size-3.5" />
                <span>Call Rider</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-brand bg-transparent px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5"
              >
                <span>Order Help</span>
              </Link>
            </div>
          </div>

          <ProfileRouteMap destinationLabel={activeOrder.destinationLabel} />
        </div>
      </div>
    </section>
  );
}
