"use client";

import Link from "next/link";
import type { AdminSectionId } from "@/components/admin/admin-types";
import { Icon } from "@/components/ui/Icon";
import type { AdminOverviewKpis } from "@/components/admin/admin-types";
import type { DbBooking, DbNotification, DbOrder } from "@/lib/backend/types";

export function AdminOverviewPanel({
  kpis,
  orders,
  bookings,
  notifications,
  onNavigate,
}: {
  kpis: AdminOverviewKpis;
  orders: DbOrder[];
  bookings: DbBooking[];
  notifications: DbNotification[];
  onNavigate: (tab: AdminSectionId) => void;
}) {
  const previewOrder =
    orders.find((o) => o.status !== "Delivered" && o.status !== "Cancelled") ?? orders[0];
  const metricCards = [
    {
      label: "Today's Revenue",
      value: `₹${kpis.todayRevenueINR.toLocaleString("en-IN")}`,
      hint: `${kpis.totalOrdersCount} orders recorded`,
      tab: "orders" as const,
      accent: "bg-callout",
      icon: "wallet" as const,
    },
    {
      label: "Active Orders",
      value: String(kpis.activeOrdersCount),
      hint: "Preparing & out for delivery",
      tab: "orders" as const,
      accent: "bg-[#e7f4e9]",
      icon: "bike" as const,
    },
    {
      label: "Pending Bookings",
      value: String(kpis.pendingBookingsCount),
      hint: "Table & banquet approvals",
      tab: "stores" as const,
      accent: "bg-[#fceee3]",
      icon: "store" as const,
    },
    {
      label: "New Job Applications",
      value: String(kpis.newApplicationsCount),
      hint: `${kpis.openJobsCount} active openings`,
      tab: "careers" as const,
      accent: "bg-[#eef2fb]",
      icon: "briefcase" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <div>
              <p className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">
                {card.label}
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-brand sm:text-[28px]">
                {card.value}
              </p>
              <p className="mt-1 text-[12px] font-medium text-muted">{card.hint}</p>
            </div>
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-2xl text-brand ${card.accent}`}
            >
              <Icon name={card.icon} className="size-5" />
            </span>
          </button>
        ))}
      </div>

      {/* Quick Operational Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-muted">Menu Catalog</p>
          <p className="mt-1 font-display text-lg font-bold text-brand">
            {kpis.availableMenuCount} / {kpis.totalMenuCount} In Stock
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-muted">Published Blog Stories</p>
          <p className="mt-1 font-display text-lg font-bold text-brand">
            {kpis.publishedPostsCount} Articles
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-muted">Active Help FAQs</p>
          <p className="mt-1 font-display text-lg font-bold text-brand">
            {kpis.activeFaqsCount} Answers
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-muted">Newsletter Foodies</p>
          <p className="mt-1 font-display text-lg font-bold text-brand">
            {kpis.subscribersCount} Subscribers
          </p>
        </div>
      </div>

      {/* Recent Orders + Notifications Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-brand">
                Recent Orders &amp; Kitchen Queue
              </h2>
              <p className="text-[12.5px] text-muted">
                Latest delivery and takeaway activity across Jaipur
              </p>
            </div>
            <div className="flex items-center gap-2">
              {previewOrder && (
                <Link
                  href={`/admin/tracking/${encodeURIComponent(previewOrder.orderNumber.replace(/^#/, ""))}`}
                  target="_blank"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-canvas px-3.5 text-[12px] font-semibold text-brand transition-colors hover:bg-callout"
                >
                  <span>Customer Tracking</span>
                  <Icon name="arrow-up-right" className="size-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => onNavigate("orders")}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-saffron px-4 text-[12px] font-semibold text-brand hover:bg-saffron-hover"
              >
                <span>Manage Orders</span>
              </button>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-border">
            {orders.slice(0, 6).map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13.5px]"
              >
                <div className="min-w-[min(100%,16rem)] flex-1">
                  <p className="font-semibold text-brand">
                    #{order.orderNumber.replace(/^#/, "")} • {order.customerName}
                  </p>
                  <p className="truncate text-[12px] text-muted">
                    {order.items.map((it) => `${it.qty}x ${it.title}`).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display font-bold text-brand">
                    ₹{order.totalINR}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      order.status === "Delivered"
                        ? "bg-[#e7f4e9] text-[#1d6b34]"
                        : order.status === "Cancelled"
                          ? "bg-[#fdece8] text-[#9b2b14]"
                          : "bg-callout text-brand"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="min-w-0 space-y-6">
          {/* Pending Bookings Snapshot */}
          <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-brand">
                Latest Bookings
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("stores")}
                className="cursor-pointer text-[12px] font-semibold text-brand underline-offset-4 hover:underline"
              >
                View all ({bookings.length})
              </button>
            </div>
            <ul className="mt-3 space-y-2.5">
              {bookings.slice(0, 3).map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-[12.5px]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-brand">
                      {b.guestName} · {b.guestsCount} guests
                    </p>
                    <p className="text-[11.5px] text-muted">
                      {b.storeName.replace(/^Jaipur Rasoi\s*—\s*/, "")} · {b.date}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      b.status === "Confirmed"
                        ? "bg-[#e7f4e9] text-[#1d6b34]"
                        : b.status === "Pending"
                          ? "bg-saffron text-brand"
                          : "bg-surface text-muted"
                    }`}
                  >
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Transactional Notification Audit Log */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-lg font-semibold text-brand">
              Transactional Alerts Log
            </h2>
            <p className="text-[12px] text-muted">
              Triggered on order transitions, reservations, &amp; job applications
            </p>
            <ul className="mt-3 space-y-2">
              {notifications.slice(0, 4).map((ntf) => (
                <li
                  key={ntf.id}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-[12px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand">{ntf.subject}</span>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase text-muted">
                      {ntf.channel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-muted">{ntf.message}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
