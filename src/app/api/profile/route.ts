import { NextResponse, type NextRequest } from "next/server";
import { isValidEmail, normalizeMobileDigits } from "@/lib/auth/validation";
import { toPublicUser } from "@/lib/backend/auth";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAuthenticatedUser,
} from "@/lib/backend/http";
import { mutateDatabase } from "@/lib/backend/store";

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json(
    { ok: true, user: toPublicUser(auth.user) },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : typeof body.fullName === "string" ? body.fullName.trim() : undefined;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : undefined;
  const phone = typeof body.phone === "string" ? body.phone.trim() : typeof body.mobile === "string" ? body.mobile.trim() : undefined;

  if (name !== undefined && name.length < 2) {
    return jsonError("Name must be at least 2 characters.", 400);
  }
  if (email !== undefined && !isValidEmail(email)) {
    return jsonError("Invalid email address format.", 400);
  }
  let formattedPhone: string | undefined;
  if (phone !== undefined) {
    const digits = normalizeMobileDigits(phone);
    if (!digits) {
      return jsonError("Invalid 10-digit Indian mobile number.", 400);
    }
    formattedPhone = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  const updated = await mutateDatabase((draft) => {
    const user = draft.users.find((u) => u.id === auth.user.id);
    if (!user) return null;
    const clash = draft.users.some(
      (u) =>
        u.id !== user.id &&
        ((email !== undefined && u.email.toLowerCase() === email) ||
          (formattedPhone !== undefined && u.phone === formattedPhone)),
    );
    if (clash) return "conflict" as const;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (formattedPhone !== undefined) user.phone = formattedPhone;
    user.updatedAt = new Date().toISOString();
    return toPublicUser(user);
  });

  if (!updated) return jsonError("User not found.", 404);
  if (updated === "conflict") {
    return jsonError("That email or mobile number belongs to another account.", 409);
  }
  return NextResponse.json(
    { ok: true, user: updated },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
