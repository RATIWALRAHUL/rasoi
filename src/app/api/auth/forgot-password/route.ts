import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { normalizeMobileDigits } from "@/lib/auth/validation";
import { jsonError, NO_STORE_HEADERS } from "@/lib/backend/http";
import { buildNotificationEntry, dispatchTransactionalAlert } from "@/lib/backend/notifications";
import { hashResetToken, RESET_THROTTLE_MS, RESET_TTL_MS } from "@/lib/backend/passwordReset";
import { mutateDatabase } from "@/lib/backend/store";

// Same answer whether or not the account exists, so this cannot be used to probe for customers.
const GENERIC_MESSAGE =
  "If an account matches, we've emailed a password reset link to its registered email address. It is valid for 30 minutes.";

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
  if (!identifier) {
    return jsonError("Enter your email address or 10-digit mobile number.", 400);
  }

  // Links must not be built from the Host header in production (reset-link poisoning).
  const siteUrl =
    process.env.SITE_URL?.trim().replace(/\/$/, "") ||
    (process.env.NODE_ENV === "production" ? "" : request.nextUrl.origin);

  const email = identifier.toLowerCase();
  const digits = normalizeMobileDigits(identifier);
  const token = randomBytes(32).toString("hex");
  const now = Date.now();

  const target = await mutateDatabase((draft) => {
    const user = draft.users.find(
      (u) =>
        u.email.toLowerCase() === email ||
        (digits !== null && normalizeMobileDigits(u.phone) === digits),
    );
    if (!user) return null;
    if (
      user.passwordReset &&
      now - Date.parse(user.passwordReset.requestedAt) < RESET_THROTTLE_MS
    ) {
      return null;
    }
    user.passwordReset = {
      tokenHash: hashResetToken(token),
      requestedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + RESET_TTL_MS).toISOString(),
    };
    // The audit log must never hold the link: admins can read it.
    draft.notifications.unshift(
      buildNotificationEntry("account", user.email, "Password reset requested", "Reset link emailed."),
    );
    return { email: user.email, name: user.name };
  });

  if (target && siteUrl) {
    const link = `${siteUrl}/reset-password?token=${token}`;
    const entry = buildNotificationEntry(
      "account",
      target.email,
      "Reset your Jaipur Rasoi password",
      `Hi ${target.name},\n\nUse this link to choose a new password (valid for 30 minutes):\n${link}\n\nIf you did not ask for this, you can ignore this email; your password stays unchanged.`,
    );
    if (process.env.NODE_ENV !== "production") {
      console.info(`[dev] Password reset link for ${target.email}: ${link}`);
    }
    void dispatchTransactionalAlert(entry);
  } else if (target) {
    console.error("SITE_URL is not set; password reset email was not sent.");
  }

  return NextResponse.json(
    { ok: true, message: GENERIC_MESSAGE },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
