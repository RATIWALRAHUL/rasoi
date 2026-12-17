import { NextResponse, type NextRequest } from "next/server";
import {
  buildCartResponseLive,
  CART_COOKIE,
  findCatalogItemLive,
  MAX_QTY,
  parseCartCookieLive,
  readCartState,
  serializeCartLines,
} from "@/lib/menu/session";

const noStoreHeaders = { "Cache-Control": "no-store" };

function attachCartCookie(res: NextResponse, rawLines: { id: string; q: number }[]) {
  res.cookies.set(CART_COOKIE, serializeCartLines(rawLines), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}

export async function GET() {
  const { view } = await readCartState();
  return NextResponse.json(view, { headers: noStoreHeaders });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400, headers: noStoreHeaders });
  }

  const itemId = typeof (body as { itemId?: unknown })?.itemId === "string" ? (body as { itemId: string }).itemId : null;
  const qtyRaw = (body as { quantity?: unknown })?.quantity;
  const delta = typeof qtyRaw === "number" && Number.isInteger(qtyRaw) && qtyRaw >= 1 && qtyRaw <= MAX_QTY ? qtyRaw : 1;

  const catalogItem = await findCatalogItemLive(itemId);
  if (!catalogItem) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404, headers: noStoreHeaders });
  }
  if (!catalogItem.isAvailable) {
    return NextResponse.json(
      { error: `${catalogItem.name} is currently unavailable for ordering.` },
      { status: 409, headers: noStoreHeaders },
    );
  }

  const existing = await parseCartCookieLive(request.cookies.get(CART_COOKIE)?.value);
  const next = new Map(existing.map((l) => [l.id, l.q]));
  next.set(catalogItem.id, Math.min(MAX_QTY, (next.get(catalogItem.id) ?? 0) + delta));
  const lines = [...next.entries()].map(([id, q]) => ({ id, q }));
  const view = await buildCartResponseLive(lines);

  const res = NextResponse.json(view, { status: 200, headers: noStoreHeaders });
  return attachCartCookie(res, lines);
}

export async function PATCH(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400, headers: noStoreHeaders });
  }

  const itemId = typeof (body as { itemId?: unknown })?.itemId === "string" ? (body as { itemId: string }).itemId : null;
  const qty = (body as { quantity?: unknown })?.quantity;
  if (!itemId || typeof qty !== "number" || !Number.isInteger(qty) || qty < 0 || qty > MAX_QTY) {
    return NextResponse.json({ error: "Invalid item quantity" }, { status: 400, headers: noStoreHeaders });
  }

  const existing = await parseCartCookieLive(request.cookies.get(CART_COOKIE)?.value);
  const next = new Map(existing.map((l) => [l.id, l.q]));
  if (qty === 0) {
    next.delete(itemId);
  } else {
    const catalogItem = await findCatalogItemLive(itemId);
    if (!catalogItem || !catalogItem.isAvailable) {
      return NextResponse.json({ error: "Dish is unavailable" }, { status: 409, headers: noStoreHeaders });
    }
    next.set(itemId, qty);
  }

  const lines = [...next.entries()].map(([id, q]) => ({ id, q }));
  const view = await buildCartResponseLive(lines);
  const res = NextResponse.json(view, { headers: noStoreHeaders });
  return attachCartCookie(res, lines);
}

export async function DELETE(request: NextRequest) {
  const itemId = request.nextUrl.searchParams.get("itemId");
  const existing = await parseCartCookieLive(request.cookies.get(CART_COOKIE)?.value);
  const lines = itemId ? existing.filter((l) => l.id !== itemId) : [];
  const view = await buildCartResponseLive(lines);
  const res = NextResponse.json(view, { headers: noStoreHeaders });
  return attachCartCookie(res, lines);
}
