import { NextResponse, type NextRequest } from "next/server";
import { isStaffOrAdmin } from "@/lib/backend/auth";
import {
  getAuthenticatedUser,
  jsonError,
  NO_STORE_HEADERS,
  requireAuthenticatedUser,
} from "@/lib/backend/http";
import { buildNotificationEntry, dispatchTransactionalAlert } from "@/lib/backend/notifications";
import {
  mapDbOrderToPastOrder,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbOrder, OrderPaymentMethod } from "@/lib/backend/types";
import { normalizePhoneDigits } from "@/lib/contact/schema";
import {
  FREE_DELIVERY_THRESHOLD_INR,
  STANDARD_DELIVERY_FEE_INR,
} from "@/lib/menu/pricing";
import {
  buildCartResponseLive,
  CART_COOKIE,
  parseCartCookieLive,
  serializeCartLines,
} from "@/lib/menu/session";

type OrderPayload = {
  fulfillmentType: "delivery" | "pickup";
  paymentMethod: "cod" | "counter-pay" | "UPI" | "Card" | "Wallet" | "COD";
  customerName: string;
  customerPhone: string;
  storeId?: string;
  deliveryAddressLabel?: string;
  deliveryAddressText?: string;
  pickupOutletName?: string;
};

function parseOrderPayload(raw: unknown): OrderPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const fulfillmentType = r.fulfillmentType === "pickup" ? "pickup" : r.fulfillmentType === "delivery" ? "delivery" : null;
  const pmRaw = r.paymentMethod;
  const validPayment =
    pmRaw === "counter-pay" ||
    pmRaw === "cod" ||
    pmRaw === "UPI" ||
    pmRaw === "Card" ||
    pmRaw === "Wallet" ||
    pmRaw === "COD";
  if (!fulfillmentType || !validPayment) return null;
  if (typeof r.customerName !== "string" || typeof r.customerPhone !== "string") return null;

  return {
    fulfillmentType,
    paymentMethod: pmRaw,
    customerName: r.customerName.trim(),
    customerPhone: r.customerPhone.trim(),
    storeId: typeof r.storeId === "string" ? r.storeId.trim() : undefined,
    deliveryAddressLabel: typeof r.deliveryAddressLabel === "string" ? r.deliveryAddressLabel.trim() : undefined,
    deliveryAddressText: typeof r.deliveryAddressText === "string" ? r.deliveryAddressText.trim() : undefined,
    pickupOutletName: typeof r.pickupOutletName === "string" ? r.pickupOutletName.trim() : undefined,
  };
}

function mapPaymentMethod(raw: OrderPayload["paymentMethod"]): OrderPaymentMethod {
  if (raw === "UPI" || raw === "Card" || raw === "Wallet" || raw === "COD") return raw;
  return raw === "counter-pay" ? "UPI" : "COD";
}

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await readDatabase();
  const statusFilter = request.nextUrl.searchParams.get("status")?.trim();
  const storeFilter = request.nextUrl.searchParams.get("storeId")?.trim();

  const visibleOrders = db.orders
    .filter((o) => {
      if (isStaffOrAdmin(auth.user.role)) return true;
      // Owner by account only: phone numbers are unverified, so matching on them leaks orders.
      return o.userId === auth.user.id;
    })
    .filter((o) => (!statusFilter || statusFilter === "all" ? true : o.status === statusFilter))
    .filter((o) => (!storeFilter || storeFilter === "all" ? true : o.storeId === storeFilter))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json(
    {
      ok: true,
      orders: visibleOrders,
      pastOrders: visibleOrders.map(mapDbOrderToPastOrder),
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const payload = parseOrderPayload(raw);
  if (!payload) {
    return jsonError("Select delivery or pickup details before placing an order.", 400);
  }

  if (payload.customerName.length < 2) {
    return jsonError("Please enter a recipient name (at least 2 characters).", 400);
  }

  const digits = normalizePhoneDigits(payload.customerPhone);
  if (!digits) {
    return jsonError("Please enter a valid 10-digit Indian mobile number.", 400);
  }

  if (payload.fulfillmentType === "delivery" && !payload.deliveryAddressText) {
    return jsonError("Please choose or add a delivery address before placing your order.", 400);
  }

  const lines = await parseCartCookieLive(request.cookies.get(CART_COOKIE)?.value);
  const cartView = await buildCartResponseLive(lines);

  if (cartView.items.length === 0) {
    return jsonError("Your cart is empty. Add at least one dish to place an order.", 400);
  }

  const subtotal = cartView.pricedSubtotal ?? 0;
  const deliveryFee =
    payload.fulfillmentType === "pickup" || subtotal >= FREE_DELIVERY_THRESHOLD_INR
      ? 0
      : STANDARD_DELIVERY_FEE_INR;
  const totalAmount = subtotal + deliveryFee;

  const sessionUser = await getAuthenticatedUser(request);
  const now = new Date();
  const nowIso = now.toISOString();
  const taken = new Set((await readDatabase()).orders.map((o) => o.orderNumber));
  let suffix = "";
  do suffix = String(10000 + Math.floor(Math.random() * 90000));
  while (taken.has(`JR-${suffix}`));
  const rawOrderCode = `JR-${suffix}`;

  const resolvedStoreId =
    payload.storeId ||
    (payload.pickupOutletName?.toLowerCase().includes("vaishali") ||
    payload.deliveryAddressText?.toLowerCase().includes("vaishali")
      ? "vaishali-nagar"
      : "malviya-nagar");

  const formattedTime = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const dbOrder: DbOrder = {
    id: `ord-${suffix}`,
    orderNumber: rawOrderCode,
    userId: sessionUser?.id ?? null,
    storeId: resolvedStoreId,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    fulfillmentType: payload.fulfillmentType,
    items: cartView.items.map((item) => ({
      menuItemId: item.itemId,
      title: item.name,
      priceINR: item.price ?? 0,
      qty: item.quantity,
      imageUrl: item.imageUrl,
    })),
    totalINR: totalAmount,
    paymentMethod: mapPaymentMethod(payload.paymentMethod),
    paymentStatus: payload.paymentMethod === "UPI" ? "Paid" : "Pending",
    deliveryAddress:
      payload.fulfillmentType === "pickup"
        ? `Self Pickup · ${payload.pickupOutletName || "Malviya Nagar (Flagship)"}`
        : payload.deliveryAddressText!,
    status: "Order Confirmed",
    riderDetails: null,
    timeline: [
      {
        stage: "Order Confirmed",
        timestamp: nowIso,
        note: `${formattedTime} · Order #${rawOrderCode} confirmed by Jaipur Rasoi Kitchen`,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const notification = buildNotificationEntry(
    "order",
    payload.customerPhone,
    `Order #${rawOrderCode} Confirmed`,
    `${payload.customerName} placed a ₹${totalAmount} ${payload.fulfillmentType} order.`,
  );

  await mutateDatabase((draft) => {
    draft.orders.unshift(dbOrder);
    draft.notifications.unshift(notification);
  });
  void dispatchTransactionalAlert(notification);

  const pastOrder = mapDbOrderToPastOrder(dbOrder);
  const emptyCart = await buildCartResponseLive([]);

  const res = NextResponse.json(
    {
      ok: true,
      order: pastOrder,
      dbOrder,
      fulfillmentType: payload.fulfillmentType,
      subtotal,
      deliveryFee,
      estimatedMinutes: payload.fulfillmentType === "pickup" ? "15–20 mins" : "25–35 mins",
      emptyCart,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );

  res.cookies.set(CART_COOKIE, serializeCartLines([]), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}
