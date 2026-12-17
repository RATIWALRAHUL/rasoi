import { cacheLife, cacheTag } from "next/cache";
import { mapDbMenuItemToFrontend, readDatabase } from "@/lib/backend/store";
import {
  isValidCategoryId,
  menuCatalogItems,
  menuCategoryCards,
  menuNavCategories,
} from "@/lib/menu/catalog";
import type { MenuCategoryId, MenuItem } from "@/lib/menu/types";

export async function getPublishedNavCategories() {
  "use cache";
  cacheLife("hours");
  return menuNavCategories;
}

export async function getPublishedCategoryCards() {
  "use cache";
  cacheLife("hours");
  return menuCategoryCards;
}

export async function getAllLiveMenuItems(): Promise<MenuItem[]> {
  const db = await readDatabase();
  return db.menuItems
    .map(mapDbMenuItemToFrontend)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getMenuItems(categoryParam?: string | null): Promise<MenuItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  const all = await getAllLiveMenuItems();
  if (!categoryParam || categoryParam === "all" || !isValidCategoryId(categoryParam)) {
    return all;
  }
  return all.filter((item) => item.categoryId === categoryParam);
}

export async function getChefSpecialItems(): Promise<MenuItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  const all = await getAllLiveMenuItems();
  return all.filter((item) => item.isChefSpecial);
}

export async function getPromoThaliItem(): Promise<MenuItem> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  const all = await getAllLiveMenuItems();
  return all.find((item) => item.id === "rajasthani-thali") ?? all[0] ?? menuCatalogItems[0];
}

export function normalizeCategoryParam(raw: string | string[] | undefined): MenuCategoryId {
  const val = Array.isArray(raw) ? raw[0] : raw;
  return isValidCategoryId(val) ? val : "all";
}

function scoreMenuMatch(item: MenuItem, tokens: string[], normalizedQuery: string): number {
  const name = item.name.toLowerCase();
  const slug = item.slug.toLowerCase();
  const category = item.categoryId.replace("-", " ").toLowerCase();
  const description = item.description.toLowerCase();
  const haystack = `${name} ${slug} ${category} ${description}`;

  if (!tokens.every((token) => haystack.includes(token))) {
    return 0;
  }

  let score = 10;
  if (name.startsWith(normalizedQuery)) score += 60;
  else if (name.includes(normalizedQuery)) score += 40;
  if (item.isChefSpecial || item.isFeatured) score += 8;
  if (item.isAvailable) score += 5;
  return score;
}

/**
 * Searches menu items using live catalog data filtered dynamically by query and category.
 */
export async function searchMenuItems(
  queryParam?: string | null,
  categoryParam?: string | null,
  options?: { popularOnly?: boolean; fresh?: boolean },
): Promise<MenuItem[]> {
  const baseItems = options?.fresh
    ? (await getAllLiveMenuItems()).filter(
        (item) =>
          !categoryParam ||
          categoryParam === "all" ||
          !isValidCategoryId(categoryParam) ||
          item.categoryId === categoryParam,
      )
    : await getMenuItems(categoryParam);

  const scoped = options?.popularOnly ? baseItems.filter((item) => item.isFeatured) : baseItems;
  const normalizedQuery = (queryParam ?? "").trim().toLowerCase();
  if (!normalizedQuery) return scoped;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return scoped
    .map((item) => ({ item, score: scoreMenuMatch(item, tokens, normalizedQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.displayOrder - b.item.displayOrder)
    .map((entry) => entry.item);
}

const DEFAULT_SUGGESTIONS = [
  "Dal Baati Churma",
  "Rajasthani Thali",
  "Shahi Paneer",
  "Gatte ki Sabzi",
  "Pyaaz ki Kachori",
  "Subz Handi Biryani",
  "Kesar Lassi",
  "Gulab Jamun",
];

/**
 * Computes search autocomplete suggestion labels for the current search input.
 */
export function getSearchSuggestions(queryParam?: string | null, pool: MenuItem[] = menuCatalogItems): string[] {
  const q = (queryParam ?? "").trim().toLowerCase();
  if (!q) return DEFAULT_SUGGESTIONS;

  const dishMatches = pool
    .filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.categoryId.replace("-", " ").toLowerCase().includes(q),
    )
    .map((item) => item.name);

  const categoryMatches = menuNavCategories
    .filter((cat) => cat.id !== "all" && cat.label.toLowerCase().includes(q))
    .map((cat) => cat.label);

  const combined = [...new Set([...dishMatches, ...categoryMatches])];
  return (combined.length > 0 ? combined : DEFAULT_SUGGESTIONS.slice(0, 5)).slice(0, 6);
}
