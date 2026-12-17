import { NextResponse, type NextRequest } from "next/server";
import {
  getSessionPayloadFromCookies,
  getTokenPayloadFromRequest,
  isStaffOrAdmin,
} from "@/lib/backend/auth";
import { readDatabase } from "@/lib/backend/store";
import type { DbUser } from "@/lib/backend/types";

export const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json(
    { ok: false, error: message, ...(extra ?? {}) },
    { status, headers: NO_STORE_HEADERS },
  );
}

export async function getAuthenticatedUser(request?: NextRequest): Promise<DbUser | null> {
  const payload = request
    ? (getTokenPayloadFromRequest(request) ?? (await getSessionPayloadFromCookies()))
    : await getSessionPayloadFromCookies();
  if (!payload) return null;
  const db = await readDatabase();
  const user = db.users.find((u) => u.id === payload.sub) ?? null;
  if (user?.passwordChangedAt && payload.iat < Math.floor(Date.parse(user.passwordChangedAt) / 1000)) {
    return null;
  }
  return user;
}

export async function requireAuthenticatedUser(request?: NextRequest): Promise<
  | { user: DbUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return { user: null, errorResponse: jsonError("Authentication required. Please sign in.", 401) };
  }
  return { user, errorResponse: null };
}

export async function requireAdminUser(request?: NextRequest): Promise<
  | { user: DbUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return { user: null, errorResponse: jsonError("Authentication required. Please sign in.", 401) };
  }
  if (!isStaffOrAdmin(user.role)) {
    return {
      user: null,
      errorResponse: jsonError("Forbidden: Admin or Staff privileges required.", 403),
    };
  }
  return { user, errorResponse: null };
}

export function slugify(raw: string): string {
  return (
    raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || `item-${Date.now()}`
  );
}
