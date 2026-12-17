import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAdminUser,
  slugify,
} from "@/lib/backend/http";
import {
  mapDbMenuItemToFrontend,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbMenuItem, MenuCuisineTag } from "@/lib/backend/types";
import { isValidCategoryId, menuNavCategories } from "@/lib/menu/catalog";
import {
  getAllLiveMenuItems,
  getPublishedCategoryCards,
  getPublishedNavCategories,
  getSearchSuggestions,
  normalizeCategoryParam,
  searchMenuItems,
} from "@/lib/menu/queries";
import type { MenuCategoryId } from "@/lib/menu/types";

const ALLOWED_CUISINES = new Set<MenuCuisineTag>([
  "Rajasthani",
  "North Indian",
  "Chinese",
  "Fast Food",
  "Desserts",
]);

export async function GET(request: NextRequest) {
  const category = normalizeCategoryParam(
    request.nextUrl.searchParams.get("category") ?? undefined,
  );
  const query = (
    request.nextUrl.searchParams.get("q") ??
    request.nextUrl.searchParams.get("search") ??
    ""
  ).trim();
  const popularOnly = request.nextUrl.searchParams.get("popular") === "true";

  const [db, navCategories, categoryCards, allLive] = await Promise.all([
    readDatabase(),
    getPublishedNavCategories(),
    getPublishedCategoryCards(),
    getAllLiveMenuItems(),
  ]);

  const items = await searchMenuItems(query, category, { popularOnly, fresh: true });
  const chefSpecials = allLive.filter((i) => i.isChefSpecial);
  const promoThali = allLive.find((i) => i.id === "rajasthani-thali") ?? allLive[0];

  const itemIds = new Set(items.map((i) => i.id));
  const dbItems = db.menuItems
    .filter((m) => itemIds.has(m.id))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return NextResponse.json(
    {
      activeCategory: category,
      query,
      suggestions: getSearchSuggestions(query, allLive),
      navCategories,
      categoryCards,
      items,
      dbItems,
      chefSpecials,
      promoThali,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const categoryRaw = typeof body.categoryId === "string" ? body.categoryId.trim() : typeof body.category === "string" ? body.category.trim().toLowerCase().replace(/\s+/g, "-") : "main-course";
  const categoryId: Exclude<MenuCategoryId, "all"> =
    isValidCategoryId(categoryRaw) && categoryRaw !== "all" ? categoryRaw : "main-course";

  if (title.length < 2 || description.length < 6) {
    return jsonError("Dish title and description are required.", 400);
  }

  const priceRaw = body.priceINR ?? body.price;
  const priceINR =
    priceRaw === null || priceRaw === ""
      ? null
      : typeof priceRaw === "number" && Number.isFinite(priceRaw) && priceRaw >= 0
        ? Math.round(priceRaw)
        : Number.isFinite(Number(priceRaw)) && Number(priceRaw) >= 0
          ? Math.round(Number(priceRaw))
          : null;

  const cuisineRaw = typeof body.cuisineTag === "string" ? (body.cuisineTag.trim() as MenuCuisineTag) : "Rajasthani";
  const cuisineTag: MenuCuisineTag = ALLOWED_CUISINES.has(cuisineRaw) ? cuisineRaw : "Rajasthani";
  const prepTimeRaw = Number(body.prepTimeMins ?? 20);
  const prepTimeMins = Number.isFinite(prepTimeRaw) && prepTimeRaw > 0 ? Math.round(prepTimeRaw) : 20;

  const imageUrl =
    typeof body.imageUrl === "string" && body.imageUrl.trim()
      ? body.imageUrl.trim()
      : "/images/dishes/shahi-paneer.webp";

  const categoryLabel =
    menuNavCategories.find((c) => c.id === categoryId)?.label ?? "Main Course";

  const baseSlug = slugify(title);
  const now = new Date().toISOString();

  const created = await mutateDatabase((draft) => {
    const slugExists = draft.menuItems.some((m) => m.slug === baseSlug || m.id === baseSlug);
    const id = slugExists ? `${baseSlug}-${randomBytes(2).toString("hex")}` : baseSlug;
    const maxOrder = draft.menuItems.reduce((acc, m) => Math.max(acc, m.displayOrder), 0);

    const nextItem: DbMenuItem = {
      id,
      slug: id,
      title,
      description,
      categoryId,
      categoryLabel,
      cuisineTag,
      priceINR,
      isPureVeg: body.isPureVeg === false ? false : true,
      isJainAvailable: Boolean(body.isJainAvailable),
      isPopular: Boolean(body.isPopular ?? true),
      isChefSpecial: Boolean(body.isChefSpecial),
      isAvailable: body.isAvailable === false ? false : true,
      imageUrl,
      imageAlt: `${title} prepared fresh at Jaipur Rasoi`,
      prepTimeMins,
      displayOrder: maxOrder + 1,
      createdAt: now,
      updatedAt: now,
    };

    draft.menuItems.push(nextItem);
    return nextItem;
  });

  revalidateTag("menu", "max");
  revalidatePath("/menu");
  revalidatePath("/");

  return NextResponse.json(
    {
      ok: true,
      dbItem: created,
      item: mapDbMenuItemToFrontend(created),
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
