import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { mapDbStoreToOutlet, mutateDatabase } from "@/lib/backend/store";
import type { DbStore } from "@/lib/backend/types";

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

  const updated = await mutateDatabase((draft) => {
    const store = draft.stores.find((s) => s.id === id || s.slug === id);
    if (!store) return null;

    if (typeof body.name === "string" && body.name.trim()) store.name = body.name.trim();
    if (typeof body.shortTitle === "string" && body.shortTitle.trim()) {
      store.shortTitle = body.shortTitle.trim();
    }
    if (typeof body.address === "string" && body.address.trim()) {
      store.address = body.address.trim();
    }
    if (typeof body.pincode === "string" && body.pincode.trim()) {
      store.pincode = body.pincode.trim();
    }
    if (typeof body.phone === "string" && body.phone.trim()) store.phone = body.phone.trim();
    if (typeof body.openingHours === "string" && body.openingHours.trim()) {
      store.openingHours = body.openingHours.trim();
    }
    if (typeof body.statusBadge === "string" && body.statusBadge.trim()) {
      store.statusBadge = body.statusBadge.trim();
    }
    if (typeof body.isOpen === "boolean") {
      store.isOpen = body.isOpen;
      if (body.statusBadge === undefined) {
        store.statusBadge = body.isOpen
          ? `Open Now · Closes ${store.openingHours.split("–")[1]?.trim() || "11:00 PM"}`
          : "Temporarily Closed · Opens 11:00 AM";
      }
    }
    if (body.rating !== undefined && Number.isFinite(Number(body.rating))) {
      store.rating = Math.min(5, Math.max(1, Number(body.rating)));
    }
    if (Array.isArray(body.amenities)) {
      store.amenities = body.amenities.map((a) => String(a).trim()).filter(Boolean);
    }
    if (Array.isArray(body.filters)) {
      store.filters = body.filters.map((f) => String(f).trim()) as DbStore["filters"];
    }
    if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
      store.imageUrl = body.imageUrl.trim();
    }
    store.updatedAt = new Date().toISOString();
    return store;
  });

  if (!updated) return jsonError("Store outlet not found.", 404);

  revalidateTag("stores", "max");
  revalidatePath("/stores");

  return NextResponse.json(
    { ok: true, dbStore: updated, store: mapDbStoreToOutlet(updated) },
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
    const idx = draft.stores.findIndex((s) => s.id === id || s.slug === id);
    if (idx === -1) return false;
    draft.stores.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("Store outlet not found.", 404);

  revalidateTag("stores", "max");
  revalidatePath("/stores");

  return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: NO_STORE_HEADERS });
}
