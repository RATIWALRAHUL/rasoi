import { NextResponse, type NextRequest } from "next/server";
import { toPublicUser } from "@/lib/backend/auth";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAuthenticatedUser,
} from "@/lib/backend/http";
import { mutateDatabase } from "@/lib/backend/store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const result = await mutateDatabase((draft) => {
    const user = draft.users.find((u) => u.id === auth.user.id);
    if (!user) return "USER_NOT_FOUND" as const;
    const addr = user.addresses.find((a) => a.id === id);
    if (!addr) return "ADDR_NOT_FOUND" as const;

    if (typeof body.label === "string" && body.label.trim()) {
      addr.label = body.label.trim();
    }
    if (typeof body.recipientName === "string" && body.recipientName.trim()) {
      addr.recipientName = body.recipientName.trim();
    }
    if (typeof body.street === "string" && body.street.trim()) {
      addr.street = body.street.trim();
    }
    if (typeof body.landmark === "string") {
      addr.landmark = body.landmark.trim() || undefined;
    }
    if (typeof body.city === "string" && body.city.trim()) {
      addr.city = body.city.trim();
    }
    if (typeof body.pincode === "string" && /^\d{6}$/.test(body.pincode.trim())) {
      addr.pincode = body.pincode.trim();
    }
    if (typeof body.phone === "string") {
      addr.phone = body.phone.trim() || undefined;
    }
    if (body.isDefault === true) {
      for (const a of user.addresses) {
        const clean = a.label.replace(/\s*\(Primary\)$/i, "");
        a.isDefault = a.id === id;
        a.label = a.id === id ? `${clean} (Primary)` : clean;
      }
    }
    user.updatedAt = new Date().toISOString();
    return { address: addr, user: toPublicUser(user) };
  });

  if (result === "USER_NOT_FOUND") return jsonError("User not found.", 404);
  if (result === "ADDR_NOT_FOUND") return jsonError("Address not found.", 404);

  return NextResponse.json(
    { ok: true, ...result },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const result = await mutateDatabase((draft) => {
    const user = draft.users.find((u) => u.id === auth.user.id);
    if (!user) return "USER_NOT_FOUND" as const;
    const prevLen = user.addresses.length;
    user.addresses = user.addresses.filter((a) => a.id !== id);
    if (user.addresses.length === prevLen) return "ADDR_NOT_FOUND" as const;
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
      user.addresses[0].label = `${user.addresses[0].label.replace(/\s*\(Primary\)$/i, "")} (Primary)`;
    }
    user.updatedAt = new Date().toISOString();
    return { addresses: user.addresses };
  });

  if (result === "USER_NOT_FOUND") return jsonError("User not found.", 404);
  if (result === "ADDR_NOT_FOUND") return jsonError("Address not found.", 404);

  return NextResponse.json(
    { ok: true, ...result },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
