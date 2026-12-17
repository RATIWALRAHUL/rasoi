import { NextResponse, type NextRequest } from "next/server";
import {
  findCatalogItemLive,
  parseWishlistCookieLive,
  readWishlistState,
  WISHLIST_COOKIE,
} from "@/lib/menu/session";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  const state = await readWishlistState();
  return NextResponse.json(state, { headers: noStoreHeaders });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400, headers: noStoreHeaders });
  }

  const itemId = typeof (body as { itemId?: unknown })?.itemId === "string" ? (body as { itemId: string }).itemId : null;
  const catalogItem = await findCatalogItemLive(itemId);
  if (!catalogItem) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404, headers: noStoreHeaders });
  }

  const existing = await parseWishlistCookieLive(request.cookies.get(WISHLIST_COOKIE)?.value);
  const next = new Set(existing);
  const added = !next.has(catalogItem.id);
  if (added) {
    next.add(catalogItem.id);
  } else {
    next.delete(catalogItem.id);
  }

  const itemIds = [...next];
  const res = NextResponse.json(
    { itemIds, count: itemIds.length, toggledItemId: catalogItem.id, added },
    { headers: noStoreHeaders },
  );
  res.cookies.set(WISHLIST_COOKIE, JSON.stringify(itemIds), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
