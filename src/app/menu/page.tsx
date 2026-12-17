import type { Metadata } from "next";
import { MenuPageClient } from "@/components/menu/MenuPageClient";
import {
  getChefSpecialItems,
  getMenuItems,
  getPromoThaliItem,
  getPublishedCategoryCards,
  getPublishedNavCategories,
} from "@/lib/menu/queries";

const title = "Jaipur Rasoi Menu | Pure Veg Authentic Rajasthani Food";
const description =
  "Explore Jaipur Rasoi's 100% pure vegetarian menu featuring traditional Rajasthani thali, Dal Baati Churma, Shahi Paneer, Gatte ki Sabzi, starters, desserts and beverages.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/menu",
  },
  openGraph: {
    title,
    description,
    url: "/menu",
    siteName: "Jaipur Rasoi",
    type: "website",
  },
};

export default async function MenuPage() {
  const [navCategories, categoryCards, allItems, chefSpecials, promoThali] = await Promise.all([
    getPublishedNavCategories(),
    getPublishedCategoryCards(),
    getMenuItems("all"),
    getChefSpecialItems(),
    getPromoThaliItem(),
  ]);

  return (
    <MenuPageClient
      navCategories={navCategories}
      categoryCards={categoryCards}
      allItems={allItems}
      chefSpecials={chefSpecials}
      promoThali={promoThali}
    />
  );
}
