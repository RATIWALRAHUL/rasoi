import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { mapDbMenuItemToFrontend, mutateDatabase } from "@/lib/backend/store";
import type { MenuCuisineTag } from "@/lib/backend/types";
import { isValidCategoryId, menuNavCategories } from "@/lib/menu/catalog";
import type { MenuCategoryId } from "@/lib/menu/types";

const CUISINE_TAGS: MenuCuisineTag[] = ["Rajasthani", "North Indian", "Chinese", "Fast Food", "Desserts"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const updated = await mutateDatabase((draft) => {
    const item = draft.menuItems.find((m) => m.id === id || m.slug === id);
    if (!item) return null;

    if (typeof body.title === "string" && body.title.trim()) {
      item.title = body.title.trim();
      item.imageAlt = `${item.title} prepared fresh at Jaipur Rasoi`;
    }
    if (typeof body.description === "string" && body.description.trim()) {
      item.description = body.description.trim();
    }
    if (typeof body.categoryId === "string" && isValidCategoryId(body.categoryId) && body.categoryId !== "all") {
      item.categoryId = body.categoryId as Exclude<MenuCategoryId, "all">;
      item.categoryLabel =
        menuNavCategories.find((c) => c.id === item.categoryId)?.label ?? item.categoryLabel;
    }
    if (
      typeof body.cuisineTag === "string" &&
      (CUISINE_TAGS as readonly string[]).includes(body.cuisineTag.trim())
    ) {
      item.cuisineTag = body.cuisineTag.trim() as MenuCuisineTag;
    }
    if (body.priceINR !== undefined || body.price !== undefined) {
      const pRaw = body.priceINR ?? body.price;
      if (pRaw === null || pRaw === "") {
        item.priceINR = null;
      } else if (Number.isFinite(Number(pRaw)) && Number(pRaw) >= 0) {
        item.priceINR = Math.round(Number(pRaw));
      }
    }
    if (typeof body.isAvailable === "boolean") item.isAvailable = body.isAvailable;
    if (typeof body.isPopular === "boolean") item.isPopular = body.isPopular;
    if (typeof body.isChefSpecial === "boolean") item.isChefSpecial = body.isChefSpecial;
    if (typeof body.isJainAvailable === "boolean") item.isJainAvailable = body.isJainAvailable;
    if (typeof body.isPureVeg === "boolean") item.isPureVeg = body.isPureVeg;
    if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
      item.imageUrl = body.imageUrl.trim();
    }
    if (body.prepTimeMins !== undefined && Number.isFinite(Number(body.prepTimeMins))) {
      item.prepTimeMins = Math.max(5, Math.round(Number(body.prepTimeMins)));
    }
    item.updatedAt = new Date().toISOString();
    return item;
  });

  if (!updated) return jsonError("Menu item not found.", 404);

  revalidateTag("menu", "max");
  revalidatePath("/menu");
  revalidatePath("/");

  return NextResponse.json(
    { ok: true, dbItem: updated, item: mapDbMenuItemToFrontend(updated) },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const deleted = await mutateDatabase((draft) => {
    const idx = draft.menuItems.findIndex((m) => m.id === id || m.slug === id);
    if (idx === -1) return false;
    draft.menuItems.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("Menu item not found.", 404);

  revalidateTag("menu", "max");
  revalidatePath("/menu");
  revalidatePath("/");

  return NextResponse.json(
    { ok: true, deletedId: id },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
