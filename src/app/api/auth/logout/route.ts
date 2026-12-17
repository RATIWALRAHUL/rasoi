import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/backend/auth";
import { NO_STORE_HEADERS } from "@/lib/backend/http";

export async function POST() {
  const res = NextResponse.json(
    { ok: true, message: "Signed out successfully." },
    { status: 200, headers: NO_STORE_HEADERS },
  );
  return clearAuthCookies(res);
}
