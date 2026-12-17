import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import type { DbUser, PublicUser, UserRole } from "@/lib/backend/types";

export const ACCESS_COOKIE = "jr_access_token";
export const REFRESH_COOKIE = "jr_refresh_token";

function secretFor(envName: string, devFallback: string): string {
  const value = process.env[envName]?.trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`${envName} must be set in production (see .env.example).`);
  }
  return devFallback;
}

function getAccessSecret(): string {
  return secretFor("JWT_SECRET", "jaipur-rasoi-dev-jwt-secret-change-in-prod-2026");
}

function getRefreshSecret(): string {
  return secretFor("JWT_REFRESH_SECRET", "jaipur-rasoi-dev-refresh-secret-2026");
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return timingSafeEqual(keyBuf, derived);
}

export function toPublicUser(user: DbUser): PublicUser {
  const { passwordHash: _omitted, passwordReset: _reset, ...safe } = user;
  void _omitted;
  void _reset;
  return safe;
}

export type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  type: "access" | "refresh";
  iat: number;
  exp: number;
};

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf.toString("base64url");
}

function base64UrlDecode(segment: string): string {
  return Buffer.from(segment, "base64url").toString("utf8");
}

function signToken(payload: Omit<JwtPayload, "iat" | "exp">, ttlSeconds: number, secret: string): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${sig}`;
}

function verifyToken(token: string, secret: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(body)) as JwtPayload;
    if (!decoded.sub || typeof decoded.exp !== "number") return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function createSessionTokens(user: DbUser) {
  const accessToken = signToken(
    { sub: user.id, email: user.email, name: user.name, role: user.role, type: "access" },
    60 * 60 * 24, // 24h
    getAccessSecret(),
  );
  const refreshToken = signToken(
    { sub: user.id, email: user.email, name: user.name, role: user.role, type: "refresh" },
    60 * 60 * 24 * 14, // 14d
    getRefreshSecret(),
  );
  return { accessToken, refreshToken };
}

export function attachAuthCookies(res: NextResponse, accessToken: string, refreshToken: string) {
  const common = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production" && process.env.FORCE_HTTPS_COOKIES === "true",
  };
  res.cookies.set(ACCESS_COOKIE, accessToken, { ...common, maxAge: 60 * 60 * 24 });
  res.cookies.set(REFRESH_COOKIE, refreshToken, { ...common, maxAge: 60 * 60 * 24 * 14 });
  return res;
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

export function getTokenPayloadFromRequest(request?: NextRequest): JwtPayload | null {
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.toLowerCase().startsWith("bearer ")) {
      const token = authHeader.slice(7).trim();
      const verified = verifyToken(token, getAccessSecret());
      if (verified) return verified;
    }
    const cookieAccess = request.cookies.get(ACCESS_COOKIE)?.value;
    if (cookieAccess) {
      const verified = verifyToken(cookieAccess, getAccessSecret());
      if (verified) return verified;
    }
    const cookieRefresh = request.cookies.get(REFRESH_COOKIE)?.value;
    if (cookieRefresh) {
      const verified = verifyToken(cookieRefresh, getRefreshSecret());
      if (verified) return verified;
    }
    return null;
  }
  return null;
}

export async function getSessionPayloadFromCookies(): Promise<JwtPayload | null> {
  const jar = await cookies();
  const access = jar.get(ACCESS_COOKIE)?.value;
  if (access) {
    const verified = verifyToken(access, getAccessSecret());
    if (verified) return verified;
  }
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (refresh) {
    const verified = verifyToken(refresh, getRefreshSecret());
    if (verified) return verified;
  }
  return null;
}

export function isStaffOrAdmin(role: UserRole | undefined | null): boolean {
  return role === "admin" || role === "staff";
}
