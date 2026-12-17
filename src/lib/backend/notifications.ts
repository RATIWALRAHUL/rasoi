import { randomBytes } from "node:crypto";
import type { DbNotification } from "@/lib/backend/types";

export function buildNotificationEntry(
  channel: DbNotification["channel"],
  recipient: string,
  subject: string,
  message: string,
): DbNotification {
  return {
    id: `ntf-${Date.now()}-${randomBytes(2).toString("hex")}`,
    channel,
    recipient,
    subject,
    message,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Best-effort async webhook / transactional email hook so order statuses, bookings,
 * and candidate applications trigger alerts when RESEND_API_KEY or NOTIFICATION_WEBHOOK_URL is configured.
 */
export async function dispatchTransactionalAlert(entry: DbNotification): Promise<void> {
  const webhook = process.env.NOTIFICATION_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    } catch {
      // Logged in db.notifications even if upstream webhook is unreachable
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey && entry.recipient.includes("@")) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: "Jaipur Rasoi <onboarding@resend.dev>",
          to: [entry.recipient],
          subject: entry.subject,
          text: entry.message,
        }),
      });
    } catch {
      // Non-fatal fallback
    }
  }
}
