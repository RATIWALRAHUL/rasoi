import type { IconName } from "@/components/ui/Icon";

export type CareerDepartmentId =
  | "all"
  | "kitchen-culinary"
  | "guest-relations"
  | "operations-management"
  | "logistics-delivery";

export type CareerDepartmentFilter = {
  id: CareerDepartmentId;
  label: string;
};

export type CareerPerk = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
};

export type CareerOpening = {
  id: string;
  title: string;
  department: Exclude<CareerDepartmentId, "all">;
  departmentLabel: string;
  employmentType: string;
  location: string;
  isCityWide?: boolean;
  experience: string;
  summary: string;
};

export type TeamTestimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl: string;
};

export const careerPerks: CareerPerk[] = [
  {
    id: "growth",
    title: "Professional Growth",
    description:
      "Structured culinary & hospitality training, internal promotions, and leadership programs.",
    icon: "trending-up",
  },
  {
    id: "heritage",
    title: "Royal Heritage & Pride",
    description:
      "Be part of preserving and celebrating Rajasthan's authentic recipes and culture.",
    icon: "cloche",
  },
  {
    id: "compensation",
    title: "Competitive Compensation",
    description:
      "Industry-leading salaries, health insurance, daily complimentary meals, and performance incentives.",
    icon: "wallet",
  },
  {
    id: "celebration",
    title: "Family & Celebration",
    description:
      "Diverse, inclusive, celebratory culture with team outings, festival celebrations, and employee recognition.",
    icon: "users",
  },
];

export const careerOpenings: CareerOpening[] = [
  {
    id: "sous-chef-rajasthani",
    title: "Sous Chef — Traditional Rajasthani Cuisine",
    department: "kitchen-culinary",
    departmentLabel: "Kitchen & Culinary",
    employmentType: "Full-time",
    location: "Malviya Nagar",
    experience: "4–6 yrs exp",
    summary:
      "Mastery of wood-fired cooking, thali preparation, and Rajasthani spice blending. Competitive pay + bonuses.",
  },
  {
    id: "floor-manager",
    title: "Restaurant Floor Manager",
    department: "operations-management",
    departmentLabel: "Operations & Management",
    employmentType: "Full-time",
    location: "Vaishali Nagar",
    experience: "3+ yrs exp",
    summary:
      "Oversee guest dining experience, staff leadership, and daily outlet operations.",
  },
  {
    id: "senior-commis-tandoor",
    title: "Senior Commis / Tandoor Specialist",
    department: "kitchen-culinary",
    departmentLabel: "Kitchen & Culinary",
    employmentType: "Full-time",
    location: "Malviya Nagar",
    experience: "2–4 yrs exp",
    summary:
      "Expertise in traditional tandoor, baati baking, missi, and royal breads.",
  },
  {
    id: "guest-relations",
    title: "Guest Relations Executive / Hostess",
    department: "guest-relations",
    departmentLabel: "Guest Relations & Service",
    employmentType: "Full-time",
    location: "Vaishali Nagar",
    experience: "1–3 yrs exp",
    summary:
      "Warm hospitality, guest welcoming, and reservation management in traditional attire.",
  },
  {
    id: "delivery-partner",
    title: "Delivery Partner (Flexible / Full-time)",
    department: "logistics-delivery",
    departmentLabel: "Logistics & Delivery",
    employmentType: "Flexible / Full-time",
    location: "Jaipur City",
    isCityWide: true,
    experience: "0–1 yr exp",
    summary:
      "Own two-wheeler, good navigation, and punctuality. Weekly payouts + incentives.",
  },
  {
    id: "head-halwai-commis",
    title: "Mithai & Churma Specialist (Halwai)",
    department: "kitchen-culinary",
    departmentLabel: "Kitchen & Culinary",
    employmentType: "Full-time",
    location: "Malviya Nagar",
    experience: "2–5 yrs exp",
    summary:
      "Craft daily fresh ghevar, almond churma, and gulab jamun following authentic Marwari halwai techniques.",
  },
  {
    id: "shift-supervisor",
    title: "Outlet Shift & Banquet Supervisor",
    department: "operations-management",
    departmentLabel: "Operations & Management",
    employmentType: "Full-time",
    location: "Vaishali Nagar",
    experience: "2+ yrs exp",
    summary:
      "Coordinate banquet bookings, rooftop service pace, and inventory readiness during peak dining hours.",
  },
];

export const careerDepartmentFilters: CareerDepartmentFilter[] = [
  { id: "all", label: `All Openings (${careerOpenings.length})` },
  { id: "kitchen-culinary", label: "Kitchen & Culinary" },
  { id: "guest-relations", label: "Guest Relations & Service" },
  { id: "operations-management", label: "Operations & Management" },
  { id: "logistics-delivery", label: "Logistics & Delivery" },
];

export const teamTestimonials: TeamTestimonial[] = [
  {
    id: "om-prakash",
    name: "Chef Om Prakash",
    role: "Head Halwai",
    quote:
      "“Joining as a commis 5 years ago, today I lead the sweets section. Jaipur Rasoi values craftsmanship and loyalty.”",
    avatarUrl: "/images/careers/om-prakash.webp",
  },
  {
    id: "anjali-sharma",
    name: "Anjali Sharma",
    role: "Floor Supervisor",
    quote:
      "“The training and supportive environment here helped me move from trainee to supervisor in under two years.”",
    avatarUrl: "/images/careers/anjali-sharma.webp",
  },
  {
    id: "mukesh-singh",
    name: "Mukesh Singh",
    role: "Senior Delivery Partner",
    quote:
      "“Consistent incentives, respect, and great support from the kitchen team make daily work satisfying.”",
    avatarUrl: "/images/careers/mukesh-singh.webp",
  },
];
