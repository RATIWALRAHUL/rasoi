import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { toPublicUser } from "@/lib/backend/auth";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAuthenticatedUser,
} from "@/lib/backend/http";
import { mutateDatabase } from "@/lib/backend/store";
import type { DbAddress } from "@/lib/backend/types";

export async function POST(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const label = typeof body.label === "string" ? body.label.trim() : "";
  const recipientName =
    typeof body.recipientName === "string" ? body.recipientName.trim() : auth.user.name;
  const street = typeof body.street === "string" ? body.street.trim() : "";
  const landmark = typeof body.landmark === "string" ? body.landmark.trim() : undefined;
  const city = typeof body.city === "string" && body.city.trim() ? body.city.trim() : "Jaipur";
  const pincode = typeof body.pincode === "string" ? body.pincode.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : auth.user.phone;
  const isDefault = Boolean(body.isDefault);

  if (!label || !street || !/^\d{6}$/.test(pincode)) {
    return jsonError("Address label, street details, and a 6-digit pincode are required.", 400);
  }

  const newAddress: DbAddress = {
    id: `addr-${Date.now()}-${randomBytes(2).toString("hex")}`,
    label: isDefault ? `${label.replace(/\s*\(Primary\)$/i, "")} (Primary)` : label,
    recipientName,
    street,
    landmark,
    city,
    pincode,
    phone,
    isDefault,
  };

  const result = await mutateDatabase((draft) => {
    const user = draft.users.find((u) => u.id === auth.user.id);
    if (!user) return null;
    if (newAddress.isDefault || user.addresses.length === 0) {
      newAddress.isDefault = true;
      user.addresses = user.addresses.map((a) => ({
        ...a,
        isDefault: false,
        label: a.label.replace(/\s*\(Primary\)$/i, ""),
      }));
    }
    user.addresses.push(newAddress);
    user.updatedAt = new Date().toISOString();
    return { address: newAddress, user: toPublicUser(user) };
  });

  if (!result) return jsonError("User not found.", 404);
  return NextResponse.json(
    { ok: true, ...result },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
