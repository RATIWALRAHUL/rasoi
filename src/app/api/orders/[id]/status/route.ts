import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { buildNotificationEntry, dispatchTransactionalAlert } from "@/lib/backend/notifications";
import { mutateDatabase } from "@/lib/backend/store";
import type { OrderStage } from "@/lib/backend/types";

const VALID_STAGES = new Set<OrderStage>([
  "Order Confirmed",
  "Preparing in Kitchen",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const normalized = decodeURIComponent(id).replace(/^#/, "").trim().toLowerCase();

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const stage = typeof body.status === "string" ? (body.status.trim() as OrderStage) : null;

  if (!stage || !VALID_STAGES.has(stage)) {
    return jsonError("Invalid order status stage.", 400);
  }

  const riderRaw = body.riderDetails as Record<string, unknown> | undefined;
  const noteRaw = typeof body.note === "string" ? body.note.trim() : "";

  const now = new Date();
  const nowIso = now.toISOString();
  const timeLabel = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  let notificationRecipient = "";
  let orderNumberForAlert = "";

  const updated = await mutateDatabase((draft) => {
    const order = draft.orders.find(
      (o) =>
        o.id.toLowerCase() === normalized ||
        o.orderNumber.replace(/^#/, "").toLowerCase() === normalized,
    );
    if (!order) return null;

    if (riderRaw && typeof riderRaw === "object") {
      const name = typeof riderRaw.name === "string" ? riderRaw.name.trim() : order.riderDetails?.name ?? "Mukesh Singh";
      const phone = typeof riderRaw.phone === "string" ? riderRaw.phone.trim() : order.riderDetails?.phone ?? "+91 98210 44120";
      const etaMins = Number.isFinite(Number(riderRaw.etaMins))
        ? Math.max(0, Math.round(Number(riderRaw.etaMins)))
        : order.riderDetails?.etaMins ?? 15;
      order.riderDetails = { name, phone, etaMins };
    } else if (stage === "Out for Delivery" && !order.riderDetails) {
      order.riderDetails = { name: "Mukesh Singh", phone: "+91 98210 44120", etaMins: 15 };
    }

    order.status = stage;
    if (stage === "Delivered") {
      order.paymentStatus = "Paid";
    } else if (stage === "Cancelled" && order.paymentStatus === "Paid") {
      order.paymentStatus = "Refunded";
    }

    const defaultNote =
      stage === "Out for Delivery" && order.riderDetails
        ? `On the way · Rider: ${order.riderDetails.name} (${order.riderDetails.phone})`
        : `${timeLabel} · Updated to ${stage}`;

    order.timeline.push({
      stage,
      timestamp: nowIso,
      note: noteRaw || defaultNote,
    });
    order.updatedAt = nowIso;

    notificationRecipient = order.customerPhone;
    orderNumberForAlert = order.orderNumber;

    const alert = buildNotificationEntry(
      "order",
      order.customerPhone,
      `Order #${order.orderNumber} · ${stage}`,
      noteRaw || defaultNote,
    );
    draft.notifications.unshift(alert);
    void dispatchTransactionalAlert(alert);

    return order;
  });

  if (!updated) return jsonError(`Order ${id} not found.`, 404);
  void notificationRecipient;
  void orderNumberForAlert;

  return NextResponse.json(
    { ok: true, order: updated },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
