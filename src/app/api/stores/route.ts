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
  mapDbStoreToOutlet,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbStore } from "@/lib/backend/types";

const ALLOWED_FILTERS = new Set<DbStore["filters"][number]>([
  "dine-in",
  "takeaway-delivery",
  "banquet-hall",
  "rooftop-dining",
]);

export async function GET(request: NextRequest) {
  const db = await readDatabase();
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const filterParam = request.nextUrl.searchParams.get("filter")?.trim() ?? "";

  const dbStores = db.stores.filter((store) => {
    if (filterParam && filterParam !== "all") {
      if (!store.filters.includes(filterParam as DbStore["filters"][number])) {
        return false;
      }
    }
    if (q) {
      const hay = `${store.name} ${store.shortTitle} ${store.address} ${store.pincode} ${store.amenities.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json(
    {
      ok: true,
      stores: dbStores.map(mapDbStoreToOutlet),
      dbStores,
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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const shortTitle =
    typeof body.shortTitle === "string" && body.shortTitle.trim()
      ? body.shortTitle.trim()
      : name.replace(/^Jaipur Rasoi\s*—?\s*/i, "").trim() || name;
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const pincode = typeof body.pincode === "string" ? body.pincode.trim() : "302001";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "+91 98765 43210";
  const openingHours =
    typeof body.openingHours === "string" && body.openingHours.trim()
      ? body.openingHours.trim()
      : "11:00 AM – 11:00 PM";

  if (name.length < 3 || address.length < 5) {
    return jsonError("Store name and full Jaipur address are required.", 400);
  }

  const rawFilters = Array.isArray(body.filters) ? body.filters : ["dine-in", "takeaway-delivery"];
  const filters = rawFilters
    .filter((f): f is DbStore["filters"][number] => typeof f === "string" && ALLOWED_FILTERS.has(f as DbStore["filters"][number]));

  const amenities = Array.isArray(body.amenities)
    ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
    : ["Dine-in", "Pure Veg", "Family Dining"];

  const now = new Date().toISOString();
  const slugBase = slugify(shortTitle || name);

  const created = await mutateDatabase((draft) => {
    const uniqueSlug = draft.stores.some((s) => s.slug === slugBase)
      ? `${slugBase}-${randomBytes(2).toString("hex")}`
      : slugBase;
    const isOpen = typeof body.isOpen === "boolean" ? body.isOpen : true;
    const ratingVal = Number.isFinite(Number(body.rating))
      ? Math.min(5, Math.max(1, Number(body.rating)))
      : 4.8;

    const next: DbStore = {
      id: `store-${uniqueSlug}`,
      slug: uniqueSlug,
      name,
      shortTitle,
      address,
      pincode,
      phone,
      openingHours,
      statusBadge:
        typeof body.statusBadge === "string" && body.statusBadge.trim()
          ? body.statusBadge.trim()
          : `Open Now · Closes ${openingHours.split("–")[1]?.trim() || "11:00 PM"}`,
      isOpen,
      rating: ratingVal,
      reviewCountLabel:
        typeof body.reviewCountLabel === "string" && body.reviewCountLabel.trim()
          ? body.reviewCountLabel.trim()
          : "120+ Reviews",
      distanceLabel:
        typeof body.distanceLabel === "string" && body.distanceLabel.trim()
          ? body.distanceLabel.trim()
          : "Jaipur City",
      amenities,
      filters: filters.length > 0 ? filters : ["dine-in"],
      mapPosition: {
        xPct: 50,
        yPct: 50,
      },
      mapsUrl:
        typeof body.mapsUrl === "string" && body.mapsUrl.trim()
          ? body.mapsUrl.trim()
          : `https://maps.google.com/?q=${encodeURIComponent(`${name} ${address}`)}`,
      imageUrl:
        typeof body.imageUrl === "string" && body.imageUrl.trim()
          ? body.imageUrl.trim()
          : "/images/stores/malviya-nagar.webp",
      imageAlt: `${name} heritage dining interior`,
      createdAt: now,
      updatedAt: now,
    };

    draft.stores.push(next);
    return next;
  });

  revalidateTag("stores", "max");
  revalidatePath("/stores");

  return NextResponse.json(
    { ok: true, dbStore: created, store: mapDbStoreToOutlet(created) },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
