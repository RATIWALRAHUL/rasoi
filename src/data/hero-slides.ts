import type { HeroSlide } from "@/types/content";

export const heroSlides: HeroSlide[] = [
  {
    id: "thali",
    title: "Taste the Flavours of Jaipur",
    titleTop: "Taste the",
    titleBottom: "Flavours of Jaipur",
    description:
      "Authentic Rajasthani cuisine and favourite Indian dishes, freshly prepared for every food lover.",
    badgeLines: ["Authentic", "Jaipur", "Taste"],
    image: {
      src: "/images/hero/rajasthani-thali.webp",
      width: 1000,
      height: 760,
      alt: "Authentic steel Rajasthani thali with baked baatis, dal tadka, paneer curry, green dal, red onions, and green chilli",
    },
  },
  {
    id: "shahi-paneer",
    title: "Royal Flavours of Rajasthan",
    titleTop: "Royal Flavours",
    titleBottom: "of Rajasthan",
    description:
      "Rich spices, traditional pure-veg recipes, and unforgettable flavours inspired by Jaipur's culinary heritage.",
    badgeLines: ["Royal", "Rajasthani", "Flavours"],
    image: {
      src: "/images/hero/shahi-paneer-hero.webp",
      width: 1000,
      height: 760,
      alt: "Rich saffron Shahi Paneer curry with soft paneer cubes, cream swirl, ginger juliennes, and coriander in a hammered copper bowl",
    },
  },
  {
    id: "dal-baati-churma",
    title: "Traditional Food, Freshly Prepared",
    titleTop: "Traditional Food,",
    titleBottom: "Freshly Prepared",
    description:
      "Enjoy the comfort of classic Rajasthani dishes, prepared with care and full of authentic flavour.",
    badgeLines: ["Made", "With", "Tradition"],
    image: {
      src: "/images/hero/dal-baati-churma-hero.webp",
      width: 1000,
      height: 760,
      alt: "Dal Baati Churma on a hammered brass platter with baatis, dal, churma and chutney in steel bowls",
    },
  },
];
