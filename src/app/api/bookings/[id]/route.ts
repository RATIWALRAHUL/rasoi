import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  buildNotificationEntry,
  dispatchTransactionalAlert,
} from "@/lib/backend/notifications";
import { mutateDatabase } from "@/lib/backend/store";
import type { BookingStatus } from "@/lib/backend/types";

const ALLOWED_STATUSES = new Set<BookingStatus>([
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const status = typeof body.status === "string" ? (body.status.trim() as BookingStatus) : undefined;

  if (status && !ALLOWED_STATUSES.has(status)) {
    return jsonError("Unsupported booking status.", 400);
  }

  const res = await mutateDatabase((draft) => {
    const booking = draft.bookings.find((b) => b.id === id || b.bookingRef === id);
    if (!booking) return null;

    if (status) booking.status = status;
    if (typeof body.date === "string" && body.date.trim()) booking.date = body.date.trim();
    if (typeof body.timeSlot === "string" && body.timeSlot.trim()) {
      booking.timeSlot = body.timeSlot.trim();
    }
    if (typeof body.notes === "string") booking.notes = body.notes.trim();
    booking.updatedAt = new Date().toISOString();

    const ntf = buildNotificationEntry(
      "booking",
      booking.email || booking.phone,
      `Reservation ${booking.bookingRef} ${booking.status}`,
      `Hi ${booking.guestName}, your ${booking.type} reservation at ${booking.storeName} (${booking.date}, ${booking.timeSlot}) is now ${booking.status}.`,
    );
    draft.notifications.unshift(ntf);
    return { booking, ntf };
  });

  if (!res) return jsonError("Reservation not found.", 404);

  void dispatchTransactionalAlert(res.ntf);

  return NextResponse.json(
    { ok: true, booking: res.booking },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const deleted = await mutateDatabase((draft) => {
    const idx = draft.bookings.findIndex((b) => b.id === id || b.bookingRef === id);
    if (idx === -1) return false;
    draft.bookings.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("Reservation not found.", 404);

  return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: NO_STORE_HEADERS });
}
