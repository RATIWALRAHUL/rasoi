import type { Testimonial } from "@/types/content";

// DEMO CONTENT from the approved design reference. Replace unverified figures/reviews
// with verified production restaurant metrics and customer testimonials before launch.
export const features = [
  { icon: "leaf", title: "Authentic Recipes", text: "Traditional Rajasthani flavours." },
  { icon: "hat", title: "Fresh Ingredients", text: "Locally sourced & quality checked." },
  { icon: "heart", title: "Hygienic Dining", text: "Clean, safe & comfortable environment." },
] as const;

export const stats = [
  { icon: "users", value: "50K+", label: "Happy Foodies" },
  { icon: "store", value: "2", label: "Locations in Jaipur" },
  { icon: "cloche", value: "100+", label: "Delicious Dishes" },
  { icon: "leaf", value: "100%", label: "Fresh & Hygienic" },
] as const;

export const testimonials: Testimonial[] = [
  {
    name: "Neha Sharma",
    quote: "The Dal Baati Churma here is simply outstanding! True Rajasthani taste.",
    avatar: "/images/avatars/neha.webp",
  },
  {
    name: "Rohit Mehta",
    quote: "A must-visit in Jaipur! Great food, warm service and a beautiful ambience.",
    avatar: "/images/avatars/rohit.webp",
  },
  {
    name: "Pooja Singh",
    quote: "Loved the authentic flavours and variety. The Rajasthani Thali is highly recommended.",
    avatar: "/images/avatars/pooja.webp",
  },
];
