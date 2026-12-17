import type { MenuCategory } from "@/types/content";

const img = (file: string, alt: string) => ({ src: `/images/categories/${file}.webp`, width: 400, height: 400, alt });

export const menuCategories: MenuCategory[] = [
  { label: "Rajasthani Specials", labelLines: ["Rajasthani", "Specials"], tone: "catPeach", image: img("shahi-paneer", "A bowl of Rajasthani Shahi Paneer curry") },
  { label: "Thali", tone: "catButter", image: img("thali", "An authentic Rajasthani thali platter") },
  { label: "Starters", tone: "coral", image: img("starters", "Char-grilled golden paneer tikka") },
  { label: "Main Course", tone: "sage", image: img("main-course", "Creamy Indian paneer butter masala") },
  { label: "Breads", tone: "sand", image: img("breads", "Freshly roasted Indian rotis") },
  { label: "Rice & Biryani", tone: "rose", image: img("biryani", "Aromatic saffron biryani") },
  { label: "Desserts", tone: "lilac", image: img("desserts", "Glossy gulab jamun in a white bowl") },
  { label: "Beverages", tone: "grey", image: img("beverages", "Tall glass of chilled creamy lassi with mint") },
];
