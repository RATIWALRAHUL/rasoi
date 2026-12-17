import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  buildNotificationEntry,
  dispatchTransactionalAlert,
} from "@/lib/backend/notifications";
import { mutateDatabase, readDatabase } from "@/lib/backend/store";
import type { DbBooking } from "@/lib/backend/types";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const storeId = request.nextUrl.searchParams.get("storeId")?.trim() || "";
  const statusParam = request.nextUrl.searchParams.get("status")?.trim() || "";

  const db = await readDatabase();
  const bookings = db.bookings
    .filter((b) => {
      if (storeId && storeId !== "all" && b.storeId !== storeId) return false;
      if (statusParam && statusParam !== "all" && b.status !== statusParam) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ ok: true, bookings }, { headers: NO_STORE_HEADERS });
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const guestName = typeof body.guestName === "string" ? body.guestName.trim() : typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : undefined;
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const timeSlot = typeof body.timeSlot === "string" ? body.timeSlot.trim() : "07:30 PM";
  const guestsCount = Number(body.guestsCount ?? body.guests ?? 4);
  const type: DbBooking["type"] = body.type === "Banquet" ? "Banquet" : "Table";
  const storeIdInput = typeof body.storeId === "string" ? body.storeId.trim() : "";
  const storeNameInput = typeof body.storeName === "string" ? body.storeName.trim() : "";
  const eventType = typeof body.eventType === "string" ? body.eventType.trim() : undefined;
  const notes = typeof body.notes === "string" ? body.notes.trim() : undefined;

  if (guestName.length < 2) {
    return jsonError("Guest name is required.", 400);
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return jsonError("Please enter a valid 10-digit mobile number.", 400);
  }
  if (!date) {
    return jsonError("Please select a reservation date.", 400);
  }
  if (!Number.isFinite(guestsCount) || guestsCount < 1 || guestsCount > 500) {
    return jsonError("Guest count must be between 1 and 500.", 400);
  }

  const bookingRef = `JR-RES-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const { booking, notification } = await mutateDatabase((draft) => {
    const matchedStore =
      draft.stores.find(
        (s) =>
          s.id === storeIdInput ||
          s.slug === storeIdInput ||
          s.name === storeNameInput ||
          s.shortTitle === storeNameInput,
      ) ?? draft.stores[0];

    const created: DbBooking = {
      id: `book-${Date.now()}`,
      bookingRef,
      type,
      storeId: matchedStore?.id ?? "malviya-nagar",
      storeName: matchedStore?.name ?? (storeNameInput || "Jaipur Rasoi — Malviya Nagar"),
      guestName,
      phone,
      email: email || undefined,
      date,
      timeSlot,
      guestsCount: Math.round(guestsCount),
      eventType,
      notes,
      status: "Pending",
      createdAt: now,
      updatedAt: now,
    };

    draft.bookings.unshift(created);

    const ntf = buildNotificationEntry(
      "booking",
      email || phone,
      `${type} Reservation Received (${bookingRef})`,
      `${guestName} requested a ${type} reservation for ${created.guestsCount} guests on ${date} at ${timeSlot} (${created.storeName}).`,
    );
    draft.notifications.unshift(ntf);

    return { booking: created, notification: ntf };
  });

  void dispatchTransactionalAlert(notification);

  return NextResponse.json(
    { ok: true, booking, bookingRef: booking.bookingRef },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
