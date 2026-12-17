import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  isValidEmail,
  normalizeMobileDigits,
  validatePassword,
} from "@/lib/auth/validation";
import {
  attachAuthCookies,
  createSessionTokens,
  hashPassword,
  toPublicUser,
} from "@/lib/backend/auth";
import { jsonError, NO_STORE_HEADERS } from "@/lib/backend/http";
import { mutateDatabase, readDatabase } from "@/lib/backend/store";
import type { DbUser } from "@/lib/backend/types";

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const mobile = typeof body.mobile === "string" ? body.mobile.trim() : typeof body.phone === "string" ? body.phone.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (fullName.length < 2) {
    return jsonError("Full name must be at least 2 characters.", 400);
  }
  if (!isValidEmail(email)) {
    return jsonError("Please provide a valid email address.", 400);
  }
  const phoneDigits = normalizeMobileDigits(mobile);
  if (!phoneDigits) {
    return jsonError("Please enter a valid 10-digit Indian mobile number.", 400);
  }
  const pwError = validatePassword(password, false);
  if (pwError) {
    return jsonError(pwError, 400);
  }

  const existingDb = await readDatabase();
  const duplicate = existingDb.users.find(
    (u) =>
      u.email.toLowerCase() === email ||
      normalizeMobileDigits(u.phone) === phoneDigits,
  );
  if (duplicate) {
    return jsonError("An account with this email or mobile number already exists.", 409);
  }

  const now = new Date().toISOString();
  const newUser: DbUser = {
    id: `usr-${Date.now()}-${randomBytes(2).toString("hex")}`,
    name: fullName,
    email,
    phone: `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`,
    passwordHash: hashPassword(password),
    role: "customer",
    membershipTier: "Silver",
    royalPoints: 250,
    walletBalance: 0,
    addresses: [],
    createdAt: now,
    updatedAt: now,
  };

  await mutateDatabase((draft) => {
    draft.users.push(newUser);
  });

  const { accessToken, refreshToken } = createSessionTokens(newUser);
  const res = NextResponse.json(
    {
      ok: true,
      message: `Welcome to Jaipur Rasoi, ${newUser.name}! Account created and signed in.`,
      user: toPublicUser(newUser),
      accessToken,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
  return attachAuthCookies(res, accessToken, refreshToken);
}
