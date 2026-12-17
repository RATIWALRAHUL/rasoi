import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  buildNotificationEntry,
  dispatchTransactionalAlert,
} from "@/lib/backend/notifications";
import { mutateDatabase, readDatabase } from "@/lib/backend/store";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await readDatabase();
  const subscribers = [...db.subscribers].sort(
    (a, b) => new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime(),
  );

  return NextResponse.json({ ok: true, subscribers }, { headers: NO_STORE_HEADERS });
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return jsonError("Please enter a valid email address.", 400);
  }

  const res = await mutateDatabase((draft) => {
    const existing = draft.subscribers.find((s) => s.email === email);
    if (existing) {
      return { subscriber: existing, alreadySubscribed: true, notification: null };
    }

    const entry = {
      id: `sub-${Date.now()}`,
      email,
      subscribedAt: new Date().toISOString(),
    };
    draft.subscribers.unshift(entry);

    const ntf = buildNotificationEntry(
      "newsletter",
      email,
      "Welcome to Jaipur Rasoi Royal Recipes",
      "You are now subscribed for royal Rajasthani recipes, chef secrets, and festive invites.",
    );
    draft.notifications.unshift(ntf);

    return { subscriber: entry, alreadySubscribed: false, notification: ntf };
  });

  if (res.notification) {
    void dispatchTransactionalAlert(res.notification);
  }

  return NextResponse.json(
    {
      ok: true,
      subscriber: res.subscriber,
      alreadySubscribed: res.alreadySubscribed,
      message: res.alreadySubscribed
        ? "You're already subscribed to Jaipur Rasoi recipes & festive updates."
        : "Khamma Ghani! Welcome to Jaipur Rasoi's royal recipe newsletter.",
    },
    { status: res.alreadySubscribed ? 200 : 201, headers: NO_STORE_HEADERS },
  );
}
