import { cacheLife } from "next/cache";
import { aboutPageContent, type AboutStatItem } from "@/data/about-content";
import { getMenuItems, getPublishedCategoryCards } from "@/lib/menu/queries";

/**
 * Fetches server-verified statistics for the About page.
 * Unverified marketing claims from the mockup (such as guest totals or store counts)
 * are omitted rather than fabricated until backed by a real store directory / analytics source.
 */
export async function getAboutPageData() {
  "use cache";
  cacheLife("minutes");

  const [menuItems, categories] = await Promise.all([
    getMenuItems("all"),
    getPublishedCategoryCards(),
  ]);

  const dishCount = menuItems.length;
  const categoryCount = categories.length;

  const verifiedStats: AboutStatItem[] = [
    {
      id: "dishes",
      icon: "cloche",
      value: `${dishCount}`,
      label: "Pure-Veg Dishes",
      isNumeric: true,
    },
    {
      id: "categories",
      icon: "users",
      value: `${categoryCount}`,
      label: "Culinary Categories",
      isNumeric: true,
    },
    {
      id: "origin",
      icon: "pin",
      value: "Jaipur",
      label: "Pink City Roots",
      isNumeric: false,
    },
    {
      id: "quality",
      icon: "rosette",
      value: "100%",
      label: "Pure Veg & Fresh",
      isNumeric: true,
    },
  ];

  return {
    content: aboutPageContent,
    stats: verifiedStats,
  };
}
