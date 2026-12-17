import { cookies } from "next/headers";
import { mapDbMenuItemToFrontend, readDatabase } from "@/lib/backend/store";
import { menuCatalogItems } from "@/lib/menu/catalog";
import type { CartItemView, CartResponse, MenuItem, WishlistResponse } from "@/lib/menu/types";

export const CART_COOKIE = "jr_cart_v1";
export const WISHLIST_COOKIE = "jr_wishlist_v1";
const MAX_QTY = 20;

const staticCatalogById = new Map(menuCatalogItems.map((item) => [item.id, item]));

export type StoredCartLine = { id: string; q: number };

async function getLiveCatalogMap(): Promise<Map<string, MenuItem>> {
  const db = await readDatabase();
  return new Map(db.menuItems.map((m) => [m.id, mapDbMenuItemToFrontend(m)]));
}

export function parseCartCookie(raw: string | undefined, catalogMap = staticCatalogById): StoredCartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const merged = new Map<string, number>();
    for (const entry of parsed) {
      if (!entry || typeof entry.id !== "string") continue;
      const item = catalogMap.get(entry.id);
      if (!item || !item.isAvailable) continue;
      const qty = typeof entry.q === "number" && Number.isInteger(entry.q) ? entry.q : 0;
      if (qty < 1) continue;
      merged.set(entry.id, Math.min(MAX_QTY, (merged.get(entry.id) ?? 0) + qty));
    }
    return [...merged.entries()].map(([id, q]) => ({ id, q }));
  } catch {
    return [];
  }
}

export function buildCartResponse(lines: StoredCartLine[], catalogMap = staticCatalogById): CartResponse {
  const items: CartItemView[] = [];
  let totalQuantity = 0;
  let pricedSum = 0;
  let hasPriced = false;
  let hasUnpricedItems = false;

  for (const line of lines) {
    const item = catalogMap.get(line.id);
    if (!item || !item.isAvailable) continue;
    totalQuantity += line.q;
    if (item.price !== null) {
      hasPriced = true;
      pricedSum += item.price * line.q;
    } else {
      hasUnpricedItems = true;
    }
    items.push({
      itemId: item.id,
      slug: item.slug,
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
      isVeg: true,
      imageUrl: item.imageUrl,
      price: item.price,
      currency: item.currency,
      quantity: line.q,
    });
  }

  return {
    items,
    totalQuantity,
    pricedSubtotal: hasPriced ? pricedSum : null,
    hasUnpricedItems,
  };
}

export async function parseCartCookieLive(raw: string | undefined): Promise<StoredCartLine[]> {
  const catalogMap = await getLiveCatalogMap();
  return parseCartCookie(raw, catalogMap);
}

export async function buildCartResponseLive(lines: StoredCartLine[]): Promise<CartResponse> {
  const catalogMap = await getLiveCatalogMap();
  return buildCartResponse(lines, catalogMap);
}

export async function readCartState(): Promise<{ lines: StoredCartLine[]; view: CartResponse }> {
  const [store, catalogMap] = await Promise.all([cookies(), getLiveCatalogMap()]);
  const lines = parseCartCookie(store.get(CART_COOKIE)?.value, catalogMap);
  return { lines, view: buildCartResponse(lines, catalogMap) };
}

export function serializeCartLines(lines: StoredCartLine[]): string {
  return JSON.stringify(lines);
}

export function parseWishlistCookie(raw: string | undefined, catalogMap = staticCatalogById): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    for (const id of parsed) {
      if (typeof id === "string" && catalogMap.has(id)) {
        seen.add(id);
      }
    }
    return [...seen];
  } catch {
    return [];
  }
}

export async function parseWishlistCookieLive(raw: string | undefined): Promise<string[]> {
  const catalogMap = await getLiveCatalogMap();
  return parseWishlistCookie(raw, catalogMap);
}

export async function readWishlistState(): Promise<WishlistResponse> {
  const [store, catalogMap] = await Promise.all([cookies(), getLiveCatalogMap()]);
  const itemIds = parseWishlistCookie(store.get(WISHLIST_COOKIE)?.value, catalogMap);
  return { itemIds, count: itemIds.length };
}

export function findCatalogItem(itemId: unknown) {
  if (typeof itemId !== "string") return null;
  return staticCatalogById.get(itemId) ?? null;
}

export async function findCatalogItemLive(itemId: unknown): Promise<MenuItem | null> {
  if (typeof itemId !== "string") return null;
  const catalogMap = await getLiveCatalogMap();
  return catalogMap.get(itemId) ?? null;
}

export { MAX_QTY };
