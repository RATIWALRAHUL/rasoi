"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { CategoryNavigation } from "@/components/menu/CategoryNavigation";
import { ChefSpecialSection } from "@/components/menu/ChefSpecialSection";
import { MenuCategoryGrid } from "@/components/menu/MenuCategoryGrid";
import { MenuHero } from "@/components/menu/MenuHero";
import { ThaliPromotion } from "@/components/menu/ThaliPromotion";
import { useStore } from "@/components/providers/StoreProvider";
import { isValidCategoryId } from "@/lib/menu/catalog";
import type {
  MenuCategoryCardData,
  MenuCategoryId,
  MenuItem,
  MenuNavCategory,
} from "@/lib/menu/types";

function CategoryUrlSync({ onSync }: { onSync: (cat: MenuCategoryId) => void }) {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category");

  useEffect(() => {
    onSync(isValidCategoryId(rawCategory) ? rawCategory : "all");
  }, [onSync, rawCategory]);

  return null;
}

export function MenuPageClient({
  navCategories,
  categoryCards,
  allItems,
  chefSpecials,
  promoThali,
}: {
  navCategories: MenuNavCategory[];
  categoryCards: MenuCategoryCardData[];
  allItems: MenuItem[];
  chefSpecials: MenuItem[];
  promoThali: MenuItem;
}) {
  const router = useRouter();
  const { setCatalogItems, openDishDetail } = useStore();
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>("all");
  const [showFullCatalog, setShowFullCatalog] = useState(false);

  useEffect(() => {
    setCatalogItems(allItems);
  }, [allItems, setCatalogItems]);

  const handleSync = useCallback((cat: MenuCategoryId) => {
    setActiveCategory(cat);
    if (cat !== "all") setShowFullCatalog(false);
  }, []);

  const selectCategory = useCallback(
    (cat: MenuCategoryId) => {
      setActiveCategory(cat);
      setShowFullCatalog(false);
      const nextUrl = cat === "all" ? "/menu" : `/menu?category=${cat}`;
      router.replace(nextUrl, { scroll: false });
    },
    [router],
  );

  const handleSelectCard = useCallback(
    (card: MenuCategoryCardData) => {
      selectCategory(card.categoryId);
      if (card.highlightSlug) {
        const match = allItems.find((i) => i.slug === card.highlightSlug);
        if (match) openDishDetail(match);
      }
    },
    [allItems, openDishDetail, selectCategory],
  );

  const filteredItems =
    activeCategory === "all"
      ? allItems
      : allItems.filter((item) => item.categoryId === activeCategory);

  const activeCategoryLabel =
    navCategories.find((c) => c.id === activeCategory)?.label ?? "All Menu";

  return (
    <main id="main-content">
      <Suspense fallback={null}>
        <CategoryUrlSync onSync={handleSync} />
      </Suspense>

      <MenuHero />

      <CategoryNavigation
        categories={navCategories}
        activeCategory={activeCategory}
        onSelectCategory={selectCategory}
      />

      <MenuCategoryGrid
        cards={categoryCards}
        filteredItems={filteredItems}
        activeCategory={activeCategory}
        activeCategoryLabel={activeCategoryLabel}
        showFullCatalog={showFullCatalog}
        onSelectCard={handleSelectCard}
        onToggleFullMenu={() => {
          setActiveCategory("all");
          setShowFullCatalog((v) => !v);
        }}
        onResetCategory={() => {
          setShowFullCatalog(false);
          selectCategory("all");
        }}
      />

      <ChefSpecialSection items={chefSpecials} />

      <ThaliPromotion promoThali={promoThali} />
    </main>
  );
}
