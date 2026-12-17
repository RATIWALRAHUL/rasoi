export type FaqCategoryId =
  | "all"
  | "orders-delivery"
  | "dine-in-reservations"
  | "menu-dietary"
  | "payments-refunds"
  | "catering-bulk";

export type FaqCategoryFilter = {
  id: FaqCategoryId;
  label: string;
};

export type FaqItem = {
  id: string;
  category: Exclude<FaqCategoryId, "all">;
  question: string;
  answer: string;
  keywords: string[];
};

export const faqCategoryFilters: FaqCategoryFilter[] = [
  { id: "all", label: "All Questions" },
  { id: "orders-delivery", label: "Orders & Delivery" },
  { id: "dine-in-reservations", label: "Dine-in & Reservations" },
  { id: "menu-dietary", label: "Menu & Dietary" },
  { id: "payments-refunds", label: "Payments & Refunds" },
  { id: "catering-bulk", label: "Catering & Bulk Orders" },
];

export const faqItems: FaqItem[] = [
  {
    id: "faq-delivery-hours",
    category: "orders-delivery",
    question: "What are your delivery hours and coverage areas in Jaipur?",
    answer:
      "We deliver daily from 11:00 AM to 11:00 PM across major areas of Jaipur including Malviya Nagar, Vaishali Nagar, C-Scheme, Mansarovar, Raja Park, Civil Lines, and surrounding neighborhoods within an 8–10 km radius of our outlets. All food is delivered fresh in tamper-proof, insulated packaging to retain authentic warmth and taste.",
    keywords: ["delivery", "hours", "timing", "coverage", "area", "malviya nagar", "vaishali nagar", "time"],
  },
  {
    id: "faq-pure-veg",
    category: "menu-dietary",
    question: "Is Jaipur Rasoi 100% pure vegetarian?",
    answer:
      "Yes, Jaipur Rasoi operates 100% pure vegetarian kitchens across both our Malviya Nagar and Vaishali Nagar outlets. From royal Rajasthani thalis, Dal Baati Churma, and Gatte ki Sabzi to smoky Paneer Tikka and heritage mithai, every dish is prepared strictly in dedicated vegetarian kitchens using pure spices and dairy.",
    keywords: ["pure veg", "vegetarian", "kitchen", "thali", "dietary"],
  },
  {
    id: "faq-table-banquet",
    category: "dine-in-reservations",
    question: "Can I book a table or banquet hall for family celebrations?",
    answer:
      "Absolutely! Both family tables and private banquet spaces can be requested directly on our Stores page or by calling +91 98765 43210 (Malviya Nagar) and +91 98765 43211 (Vaishali Nagar). Our Vaishali Nagar outlet also features dedicated banquet seating and rooftop dining for family gatherings and celebrations.",
    keywords: ["book", "table", "banquet", "hall", "reservation", "family", "celebration", "rooftop"],
  },
  {
    id: "faq-live-tracking",
    category: "orders-delivery",
    question: "How do I track my active food order live?",
    answer:
      "After placing an order, click 'Track Order in My Profile' or visit your Customer Profile dashboard to view live stage updates (Order Confirmed, Preparing in Kitchen, Out for Delivery, Delivered), rider contact information, and route preview. You can also check real-time order updates by calling our kitchen desk with your #JR order number.",
    keywords: ["track", "active order", "live", "rider", "status", "profile"],
  },
  {
    id: "faq-jain-no-onion",
    category: "menu-dietary",
    question: "Do you offer Jain or no-onion no-garlic Rajasthani dishes?",
    answer:
      "Yes, many of our classic Marwari dishes—including Dal Baati Churma, Gatte ki Sabzi, Ker Sangri, Shahi Paneer, and plain breads—can be freshly prepared without onion or garlic upon request. Add your preference in order or reservation notes, or call the outlet directly before kitchen preparation begins.",
    keywords: ["jain", "no onion", "no garlic", "allergy", "custom"],
  },
  {
    id: "faq-cancellation-refund",
    category: "payments-refunds",
    question: "What is your cancellation and refund policy?",
    answer:
      "Orders may be modified or cancelled without penalty before kitchen preparation begins by calling +91 98765 43210 immediately. Because dishes are cooked fresh per order, cancellations after preparation starts cannot be refunded. For Pay on Delivery and Counter Pickup orders, no online card charge is captured beforehand; any quality or missing-item issue reported upon arrival is resolved promptly by re-dispatching the dish or crediting your account.",
    keywords: ["cancellation", "refund", "return", "policy", "delivery", "payment", "issue"],
  },
  {
    id: "faq-royal-points",
    category: "payments-refunds",
    question: "How can I redeem my Royal Points or wallet balance?",
    answer:
      "You can inspect your current Royal Foodie loyalty tier, points balance, and wallet history inside the 'Jaipur Rasoi Wallet' section of your Profile dashboard. Online gateway redemption is being connected for automated checkout; meanwhile, mention your registered mobile number at our restaurant counters or phone desk to check reward eligibility.",
    keywords: ["royal points", "wallet", "redeem", "rewards", "loyalty", "discount"],
  },
  {
    id: "faq-catering-jaipur",
    category: "catering-bulk",
    question: "Do you undertake wedding and corporate catering in Jaipur?",
    answer:
      "Yes, our culinary team caters royal thali spreads, live dal baati & halwai dessert stations, festive corporate lunches, and family functions across Jaipur for 20 to 500+ guests. Reach us at hello@jaipurrasoi.com or submit a Partnership / Banquet request on our Contact page with your guest count and preferred date.",
    keywords: ["wedding", "corporate", "catering", "bulk", "party", "events", "halwai"],
  },
];

export function normalizeFaqCategory(raw?: string | null): FaqCategoryId {
  if (!raw) return "all";
  return faqCategoryFilters.some((f) => f.id === raw) ? (raw as FaqCategoryId) : "all";
}
