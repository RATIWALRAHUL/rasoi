import { NextResponse, type NextRequest } from "next/server";
import { normalizeMobileDigits } from "@/lib/auth/validation";
import {
  attachAuthCookies,
  createSessionTokens,
  toPublicUser,
  verifyPassword,
} from "@/lib/backend/auth";
import { jsonError, NO_STORE_HEADERS } from "@/lib/backend/http";
import { readDatabase } from "@/lib/backend/store";

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const identifierRaw =
    typeof body.identifier === "string"
      ? body.identifier.trim()
      : typeof body.email === "string"
        ? body.email.trim()
        : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!identifierRaw || password.length < 4) {
    return jsonError("Please enter your email or mobile number and password.", 400);
  }

  const db = await readDatabase();
  const normalizedEmail = identifierRaw.toLowerCase();
  const digits = normalizeMobileDigits(identifierRaw);

  const user = db.users.find(
    (u) =>
      u.email.toLowerCase() === normalizedEmail ||
      (digits !== null && normalizeMobileDigits(u.phone) === digits),
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return jsonError("Invalid email/mobile number or password.", 401);
  }

  const { accessToken, refreshToken } = createSessionTokens(user);
  const res = NextResponse.json(
    {
      ok: true,
      message: `Signed in as ${user.name} (${user.role}).`,
      user: toPublicUser(user),
      accessToken,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
  return attachAuthCookies(res, accessToken, refreshToken);
}
