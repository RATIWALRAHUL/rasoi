"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { storeOutlets, type StoreOutlet } from "@/data/stores-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";
import { normalizePhoneDigits } from "@/lib/contact/schema";

export type BookingKind = "table" | "banquet";

function ReservationFormBody({
  outlets,
  initialOutletId,
  initialKind,
  defaultName,
  defaultPhone,
  onClose,
}: {
  outlets: StoreOutlet[];
  initialOutletId: string;
  initialKind: BookingKind;
  defaultName: string;
  defaultPhone: string;
  onClose: () => void;
}) {
  const [outletId, setOutletId] = useState(initialOutletId);
  const [kind, setKind] = useState<BookingKind>(initialKind);
  const [guestName, setGuestName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [partySize, setPartySize] = useState(initialKind === "banquet" ? "25 Guests" : "4 Guests");
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState("Dinner · 7:30 PM");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);

  const activeOutlet = outlets.find((o) => o.id === outletId) ?? outlets[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || guestName.trim().length < 2) {
      setError("Please enter your full name for the reservation.");
      return;
    }
    if (!normalizePhoneDigits(phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!dateStr) {
      setError("Please choose a dining date.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: kind === "banquet" ? "Banquet" : "Table",
          storeId: activeOutlet.id,
          storeName: activeOutlet.name,
          guestName: guestName.trim(),
          phone: phone.trim(),
          date: dateStr,
          timeSlot: slot,
          guestsCount: Number.parseInt(partySize, 10) || (kind === "banquet" ? 25 : 4),
          notes: notes.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        bookingRef?: string;
      };
      if (!res.ok || !data.bookingRef) {
        setError(data.error ?? "Unable to save reservation right now. Please try again.");
        return;
      }
      setConfirmationRef(data.bookingRef);
    } catch {
      setError("Network error saving reservation. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-callout/45 px-6 py-4">
        <div>
          <h2 id="reservation-modal-title" className="font-display text-lg font-semibold text-brand">
            {kind === "banquet" ? "Reserve Banquet & Party Hall" : "Book a Table at Jaipur Rasoi"}
          </h2>
          <p className="mt-0.5 text-[12px] font-medium text-muted">
            Select your outlet, time slot, and party details
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close reservation dialog"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand transition-colors hover:bg-saffron/35"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {confirmationRef ? (
          <div className="space-y-4 py-2 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e6f4e4] text-[#1b6a30]">
              <Icon name="check" className="size-6" />
            </span>
            <div>
              <h3 className="font-display text-xl font-extrabold text-ink">
                Reservation Request Confirmed ({confirmationRef})
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-body">
                {activeOutlet.shortTitle} • {kind === "banquet" ? "Banquet Hall" : "Dining Table"} for{" "}
                <strong>{partySize}</strong> on <strong>{dateStr}</strong> ({slot}).
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-4 text-left text-[12.5px] text-body shadow-card">
              Your booking request has been logged with our Jaipur hospitality desk ({confirmationRef}). Our floor team confirms tables promptly or you may call {activeOutlet.phone}.
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <a
                href={`tel:${activeOutlet.phone.replace(/\s+/g, "")}`}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                <Icon name="phone" className="size-3.5" />
                <span>Call {activeOutlet.phone}</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 cursor-pointer items-center rounded-full border border-brand bg-transparent px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-brand/5"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-semibold text-[#9b2b14]"
              >
                {error}
              </p>
            )}

            <div>
              <label htmlFor="res-outlet" className="mb-1 block text-xs font-bold text-ink">
                Outlet Location
              </label>
              <select
                id="res-outlet"
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={kind === "table"}
                onClick={() => {
                  setKind("table");
                  setPartySize("4 Guests");
                }}
                className={`min-h-11 cursor-pointer rounded-full border px-3 py-1.5 text-center text-xs font-semibold leading-tight transition-colors ${
                  kind === "table"
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-surface text-brand hover:bg-canvas"
                }`}
              >
                Family Dining Table
              </button>
              <button
                type="button"
                aria-pressed={kind === "banquet"}
                onClick={() => {
                  setKind("banquet");
                  setPartySize("25 Guests");
                }}
                className={`min-h-11 cursor-pointer rounded-full border px-3 py-1.5 text-center text-xs font-semibold leading-tight transition-colors ${
                  kind === "banquet"
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-surface text-brand hover:bg-canvas"
                }`}
              >
                Banquet / Event Hall
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="res-date" className="mb-1 block text-xs font-bold text-ink">
                  Date
                </label>
                <input
                  id="res-date"
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div>
                <label htmlFor="res-slot" className="mb-1 block text-xs font-bold text-ink">
                  Time Slot
                </label>
                <select
                  id="res-slot"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                >
                  <option>Lunch · 12:30 PM</option>
                  <option>Lunch · 1:45 PM</option>
                  <option>Dinner · 7:30 PM</option>
                  <option>Dinner · 8:30 PM</option>
                  <option>Late Dinner · 9:30 PM</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="res-guests" className="mb-1 block text-xs font-bold text-ink">
                  Party Size
                </label>
                <select
                  id="res-guests"
                  value={partySize}
                  onChange={(e) => setPartySize(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                >
                  {kind === "table" ? (
                    <>
                      <option>2 Guests</option>
                      <option>4 Guests</option>
                      <option>6 Guests</option>
                      <option>8+ Guests</option>
                    </>
                  ) : (
                    <>
                      <option>15 Guests</option>
                      <option>25 Guests</option>
                      <option>50 Guests</option>
                      <option>80+ Banquet Guests</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="res-phone" className="mb-1 block text-xs font-bold text-ink">
                  Mobile Number
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
            </div>

            <div>
              <label htmlFor="res-name" className="mb-1 block text-xs font-bold text-ink">
                Guest Name
              </label>
              <input
                id="res-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your full name"
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div>
              <label htmlFor="res-notes" className="mb-1 block text-xs font-bold text-ink">
                Special Requests (Optional)
              </label>
              <input
                id="res-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Rooftop table, birthday cake, Jain food preference..."
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-60"
              >
                {submitting ? "Submitting Request..." : "Confirm Reservation Request"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export function TableReservationModal({
  open,
  sessionKey,
  outlets = storeOutlets,
  initialOutletId,
  initialKind,
  defaultName,
  defaultPhone,
  onClose,
}: {
  open: boolean;
  sessionKey: number;
  outlets?: StoreOutlet[];
  initialOutletId: string;
  initialKind: BookingKind;
  defaultName: string;
  defaultPhone: string;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      {...closedByAnyProps}
      aria-labelledby="reservation-modal-title"
      onClose={onClose}
      className="jr-modal mb-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-border bg-canvas p-0 text-brand shadow-[0_28px_64px_rgb(45_22_18/0.32)] backdrop:bg-brand/45 open:flex sm:m-auto sm:max-h-[88dvh] sm:w-[min(94vw,520px)] sm:rounded-3xl"
    >
      {open && (
        <ReservationFormBody
          key={`${initialOutletId}-${initialKind}-${sessionKey}`}
          outlets={outlets}
          initialOutletId={initialOutletId}
          initialKind={initialKind}
          defaultName={defaultName}
          defaultPhone={defaultPhone}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}
