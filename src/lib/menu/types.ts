export type MenuCategoryId =
  | "all"
  | "thali"
  | "main-course"
  | "breads"
  | "rice-biryani"
  | "starters"
  | "desserts"
  | "beverages";

export type MenuNavIcon =
  | "all-menu"
  | "thali"
  | "main-course"
  | "breads"
  | "rice-biryani"
  | "starters"
  | "desserts"
  | "beverages";

export type MenuNavCategory = {
  id: MenuCategoryId;
  label: string;
  icon: MenuNavIcon;
};

export type MenuCategoryCardData = {
  id: string;
  categoryId: Exclude<MenuCategoryId, "all">;
  title: string;
  titleLines?: [string, string];
  description: string;
  highlightSlug?: string;
  gradientClass: string;
  imageUrl: string;
  imageAlt: string;
};

export type MenuItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: Exclude<MenuCategoryId, "all">;
  imageUrl: string;
  imageAlt: string;
  price: number | null;
  currency: "INR";
  isAvailable: boolean;
  isFeatured: boolean;
  isChefSpecial: boolean;
  displayOrder: number;
};

export type CartItemView = {
  itemId: string;
  slug: string;
  name: string;
  description: string;
  categoryId: Exclude<MenuCategoryId, "all">;
  isVeg: boolean;
  imageUrl: string;
  price: number | null;
  currency: "INR";
  quantity: number;
};

export type CartResponse = {
  items: CartItemView[];
  totalQuantity: number;
  pricedSubtotal: number | null;
  hasUnpricedItems: boolean;
};

export type WishlistResponse = {
  itemIds: string[];
  count: number;
};
