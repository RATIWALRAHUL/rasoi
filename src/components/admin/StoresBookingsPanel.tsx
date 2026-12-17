"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import type { BookingStatus, DbBooking, DbStore } from "@/lib/backend/types";

const BOOKING_STATUSES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

export function StoresBookingsPanel({
  stores,
  bookings,
  onRefresh,
}: {
  stores: DbStore[];
  bookings: DbBooking[];
  onRefresh: () => Promise<void>;
}) {
  const [bookingFilter, setBookingFilter] = useState<string>("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [newStoreOpen, setNewStoreOpen] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storePhone, setStorePhone] = useState("+91 98765 43212");
  const [storePincode, setStorePincode] = useState("302004");
  const [savingStore, setSavingStore] = useState(false);

  const visibleBookings = bookings.filter((b) =>
    bookingFilter === "all" ? true : b.status === bookingFilter,
  );

  const toggleStoreOpen = async (store: DbStore) => {
    const res = await fetch(`/api/stores/${encodeURIComponent(store.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: !store.isOpen }),
    });
    if (res.ok) {
      setFeedback(
        `${store.shortTitle} marked ${!store.isOpen ? "Open Now" : "Temporarily Closed"}.`,
      );
      await onRefresh();
    }
  };

  const handleCreateStore = async (e: FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !storeAddress.trim()) return;
    setSavingStore(true);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: storeName.trim(),
          address: storeAddress.trim(),
          phone: storePhone.trim(),
          pincode: storePincode.trim(),
          amenities: ["Dine-in", "Pure Veg", "Takeaway", "Family Dining"],
        }),
      });
      if (res.ok) {
        setFeedback(`Added outlet "${storeName.trim()}".`);
        setStoreName("");
        setStoreAddress("");
        setNewStoreOpen(false);
        await onRefresh();
      }
    } finally {
      setSavingStore(false);
    }
  };

  const updateBookingStatus = async (booking: DbBooking, nextStatus: BookingStatus) => {
    const res = await fetch(`/api/bookings/${encodeURIComponent(booking.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback(`Booking ${booking.bookingRef} marked ${nextStatus}.`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <p
          role="status"
          className="inline-block rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12.5px] font-semibold text-[#1d6b34]"
        >
          {feedback}
        </p>
      )}

      {/* Outlets Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-brand">
              Jaipur Rasoi Outlets ({stores.length})
            </h2>
            <p className="text-[13px] text-muted">
              Control live dining open/closed status shown on /stores
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewStoreOpen((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand hover:bg-saffron-hover"
          >
            <Icon name="plus" className="size-4" />
            <span>Add Jaipur Outlet</span>
          </button>
        </div>

        {newStoreOpen && (
          <form
            onSubmit={handleCreateStore}
            className="grid gap-3 rounded-2xl border border-saffron-hover/50 bg-callout/45 p-5 shadow-card sm:grid-cols-2"
          >
            <input
              type="text"
              required
              placeholder="Outlet Name (e.g. Jaipur Rasoi — C-Scheme)"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <input
              type="text"
              required
              placeholder="Full Street Address"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <input
              type="text"
              placeholder="Phone"
              value={storePhone}
              onChange={(e) => setStorePhone(e.target.value)}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Pincode"
                value={storePincode}
                onChange={(e) => setStorePincode(e.target.value)}
                className="h-11 flex-1 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
              <button
                type="submit"
                disabled={savingStore}
                className="h-11 cursor-pointer rounded-full bg-brand px-6 text-xs font-semibold text-white hover:bg-cocoa"
              >
                {savingStore ? "Saving..." : "Save Outlet"}
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          {stores.map((store) => (
            <article
              key={store.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div className="flex items-start gap-4">
                <div className="relative size-18 shrink-0 overflow-hidden rounded-xl border border-border bg-tile-sand">
                  <Image
                    src={store.imageUrl}
                    alt={store.name}
                    width={96}
                    height={96}
                    className="size-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-brand">
                      {store.name}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                        store.isOpen
                          ? "bg-[#e7f4e9] text-[#1d6b34]"
                          : "bg-[#fdece8] text-[#9b2b14]"
                      }`}
                    >
                      {store.isOpen ? "Open Now" : "Closed"}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted">{store.address}</p>
                  <p className="mt-0.5 text-[12px] font-medium text-brand">
                    {store.phone} · {store.openingHours}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="text-[12px] font-semibold text-muted">
                  Rating ★ {store.rating.toFixed(1)} ({store.reviewCountLabel.replace(/^\(|\)$/g, "")})
                </span>
                <button
                  type="button"
                  onClick={() => void toggleStoreOpen(store)}
                  className={`h-9 cursor-pointer rounded-full px-4 text-[12px] font-semibold transition-colors ${
                    store.isOpen
                      ? "border border-[#c83e21]/30 text-[#9b2b14] hover:bg-[#fdece8]"
                      : "bg-saffron text-brand hover:bg-saffron-hover"
                  }`}
                >
                  {store.isOpen ? "Mark Closed" : "Reopen Outlet"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Table & Banquet Reservations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-brand">
              Table &amp; Banquet Reservations ({bookings.length})
            </h2>
            <p className="text-[13px] text-muted">
              Approve, complete, or cancel incoming requests from /stores
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["all", ...BOOKING_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setBookingFilter(st)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
                  bookingFilter === st
                    ? "border-saffron bg-saffron text-brand"
                    : "border-border bg-surface text-body hover:bg-callout/45"
                }`}
              >
                {st === "all" ? "All Bookings" : st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {visibleBookings.map((booking) => (
            <article
              key={booking.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div className="min-w-[min(100%,16rem)] flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-callout px-2.5 py-0.5 text-[11px] font-bold text-brand">
                    {booking.bookingRef}
                  </span>
                  <h3 className="font-display text-[16px] font-semibold text-brand">
                    {booking.guestName} · {booking.type} ({booking.guestsCount} guests)
                  </h3>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                      booking.status === "Confirmed"
                        ? "bg-[#e7f4e9] text-[#1d6b34]"
                        : booking.status === "Cancelled"
                          ? "bg-[#fdece8] text-[#9b2b14]"
                          : "bg-saffron text-brand"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <p className="text-[12.5px] text-muted">
                  {booking.storeName} · {booking.date} ({booking.timeSlot}) · {booking.phone}
                </p>
                {booking.notes && (
                  <p className="text-[12.5px] text-body">Note: {booking.notes}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {booking.status !== "Confirmed" && booking.status !== "Completed" && (
                  <button
                    type="button"
                    onClick={() => void updateBookingStatus(booking, "Confirmed")}
                    className="h-9 cursor-pointer rounded-full bg-saffron px-4 text-[12px] font-semibold text-brand hover:bg-saffron-hover"
                  >
                    Confirm
                  </button>
                )}
                {booking.status === "Confirmed" && (
                  <button
                    type="button"
                    onClick={() => void updateBookingStatus(booking, "Completed")}
                    className="h-9 cursor-pointer rounded-full bg-brand px-4 text-[12px] font-semibold text-white hover:bg-cocoa"
                  >
                    Mark Seated / Completed
                  </button>
                )}
                {booking.status !== "Cancelled" && (
                  <button
                    type="button"
                    onClick={() => void updateBookingStatus(booking, "Cancelled")}
                    className="h-9 cursor-pointer rounded-full border border-[#c83e21]/30 px-4 text-[12px] font-semibold text-[#9b2b14] hover:bg-[#fdece8]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
