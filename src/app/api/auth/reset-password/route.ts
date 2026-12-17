import { NextResponse, type NextRequest } from "next/server";
import { validatePassword } from "@/lib/auth/validation";
import { hashPassword } from "@/lib/backend/auth";
import { jsonError, NO_STORE_HEADERS } from "@/lib/backend/http";
import { hashResetToken } from "@/lib/backend/passwordReset";
import { mutateDatabase } from "@/lib/backend/store";

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  const pwError = validatePassword(password, true);
  if (pwError) return jsonError(pwError, 400);

  const tokenHash = token ? hashResetToken(token) : "";
  const ok = await mutateDatabase((draft) => {
    const user = draft.users.find((u) => tokenHash && u.passwordReset?.tokenHash === tokenHash);
    if (!user?.passwordReset || Date.parse(user.passwordReset.expiresAt) < Date.now()) return false;
    const now = new Date().toISOString();
    user.passwordHash = hashPassword(password);
    user.passwordReset = undefined; // single use
    user.passwordChangedAt = now; // signs out every older session
    user.updatedAt = now;
    return true;
  });

  if (!ok) return jsonError("This reset link is invalid or has expired. Please request a new one.", 400);
  return NextResponse.json(
    { ok: true, message: "Password updated. You can now log in with your new password." },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
