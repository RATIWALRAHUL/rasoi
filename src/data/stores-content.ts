export type StoreFilterId =
  | "all"
  | "dine-in"
  | "takeaway-delivery"
  | "banquet-hall"
  | "rooftop-dining";

export type StoreFilterOption = {
  id: StoreFilterId;
  label: string;
};

export type StoreOutlet = {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  imageUrl: string;
  imageAlt: string;
  statusBadge: string;
  rating: string;
  reviewCountLabel: string;
  address: string;
  pincode: string;
  phone: string;
  hours: string;
  distanceLabel: string;
  amenities: string[];
  filters: Exclude<StoreFilterId, "all">[];
  mapPosition: {
    xPct: number;
    yPct: number;
  };
  mapsUrl: string;
  searchKeywords: string[];
};

export const storeFilterOptions: StoreFilterOption[] = [
  { id: "all", label: "All Locations (2)" },
  { id: "dine-in", label: "Dine-in" },
  { id: "takeaway-delivery", label: "Takeaway / Delivery" },
  { id: "banquet-hall", label: "Banquet & Party Hall" },
  { id: "rooftop-dining", label: "Rooftop Dining" },
];

/**
 * Jaipur Rasoi outlet directory grounded in existing Malviya Nagar & Vaishali Nagar locations.
 * Ratings and review totals reflect the approved design specification and should be wired to a verified review feed for production.
 */
export const storeOutlets: StoreOutlet[] = [
  {
    id: "malviya-nagar",
    slug: "malviya-nagar",
    name: "Jaipur Rasoi — Malviya Nagar (Flagship)",
    shortTitle: "Jaipur Rasoi — Malviya Nagar",
    imageUrl: "/images/stores/malviya-nagar.webp",
    imageAlt:
      "Warm carved sandstone arched dining hall at Jaipur Rasoi Malviya Nagar with glowing lanterns and set dining tables",
    statusBadge: "Open Now • Closes 11:30 PM",
    rating: "4.9",
    reviewCountLabel: "(1,200+ Reviews)",
    address: "Plot 42, Sector 4, Near Apex Circle, Malviya Nagar, Jaipur - 302017",
    pincode: "302017",
    phone: "+91 98765 43210",
    hours: "11:00 AM – 11:30 PM",
    distanceLabel: "15 mins from city center",
    amenities: ["Dine-in", "Valet Parking", "Family Dining", "Pure Veg", "AC Hall"],
    filters: ["dine-in", "takeaway-delivery"],
    mapPosition: { xPct: 30, yPct: 58 },
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Plot+42+Sector+4+Apex+Circle+Malviya+Nagar+Jaipur+302017",
    searchKeywords: [
      "malviya nagar",
      "sector 4",
      "apex circle",
      "302017",
      "flagship",
      "family dining",
      "ac hall",
      "valet parking",
      "takeaway",
      "delivery",
    ],
  },
  {
    id: "vaishali-nagar",
    slug: "vaishali-nagar",
    name: "Jaipur Rasoi — Vaishali Nagar",
    shortTitle: "Jaipur Rasoi — Vaishali Nagar",
    imageUrl: "/images/stores/vaishali-nagar.webp",
    imageAlt:
      "Heritage Rajasthani courtyard arched dining hall at Jaipur Rasoi Vaishali Nagar with upper gallery and warm chandeliers",
    statusBadge: "Open Now • Closes 11:00 PM",
    rating: "4.8",
    reviewCountLabel: "(850+ Reviews)",
    address: "2nd Floor, Queens Road Corner, Vaishali Nagar, Jaipur - 302021",
    pincode: "302021",
    phone: "+91 98765 43211",
    hours: "11:00 AM – 11:00 PM",
    distanceLabel: "15 mins from city center",
    amenities: ["Dine-in", "Rooftop Seating", "Banquet Hall", "Pure Veg", "Valet Parking"],
    filters: ["dine-in", "takeaway-delivery", "banquet-hall", "rooftop-dining"],
    mapPosition: { xPct: 71, yPct: 33 },
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Queens+Road+Vaishali+Nagar+Jaipur+302021",
    searchKeywords: [
      "vaishali nagar",
      "queens road",
      "302021",
      "rooftop seating",
      "rooftop dining",
      "banquet hall",
      "party hall",
      "valet parking",
      "takeaway",
      "delivery",
    ],
  },
];

export const storesPageCopy = {
  heading: "Visit Our Jaipur Rasoi Outlets",
  subtitle:
    "Experience royal Rajasthani hospitality, rich flavors, and warm ambience across Jaipur",
  searchPlaceholder: "Search by area, pincode or landmark...",
  searchButtonLabel: "Find Store",
  mapHeading: "Find Us on the Map",
  mapSubtitle: "Locate our authentic Rajasthani dining spots in Jaipur",
  banquetBanner: {
    heading: "Hosting a Royal Celebration or Family Feast?",
    subtitle:
      "Reserve your table or banquet hall for private events, family gatherings, and weddings.",
    ctaLabel: "Reserve Banquet & Table",
  },
};
