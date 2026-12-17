import type { Dish } from "@/types/content";

const img = (file: string, alt: string) => ({ src: `/images/dishes/${file}.webp`, width: 600, height: 600, alt });

export const dishFilters = ["All", "Rajasthani", "North Indian", "Chinese", "Fast Food", "Desserts"];

// No prices or ratings shown on Popular Dishes cards to match Reference A.
export const dishes: Dish[] = [
  { slug: "dal-baati-churma", name: "Dal Baati Churma", category: "Rajasthani", tone: "peach", image: img("dal-baati-churma", "Brass platter of Dal Baati Churma with three baked baatis and three katoris") },
  { slug: "shahi-paneer", name: "Shahi Paneer", category: "Rajasthani", tone: "butter", image: img("shahi-paneer", "Hammered dark bronze bowl of creamy saffron Rajasthani Shahi Paneer curry") },
  { slug: "gatte-ki-sabzi", name: "Gatte ki Sabzi", category: "Rajasthani", tone: "sky", image: img("gatte-ki-sabzi", "Dark hammered bowl of golden Rajasthani Gatte ki Sabzi dumpling curry") },
  { slug: "ker-sangri", name: "Ker Sangri", category: "Rajasthani", tone: "rose", image: img("ker-sangri", "Dark silver bowl of dry spiced Rajasthani Ker Sangri") },
  { slug: "pyaaz-ki-kachori", name: "Pyaaz ki Kachori", category: "Rajasthani", tone: "butter", image: img("pyaaz-kachori", "Crispy golden Pyaaz ki Kachori on a small steel plate with tamarind chutney") },
];
