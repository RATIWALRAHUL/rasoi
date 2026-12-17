import type { BlogArticleSection, BlogCategoryId } from "@/data/blog-content";
import type { CareerDepartmentId } from "@/data/careers-content";
import type { FaqCategoryId } from "@/data/faq-content";
import type { MenuCategoryId } from "@/lib/menu/types";

export type UserRole = "customer" | "staff" | "admin";
export type MembershipTier = "Silver" | "Gold" | "Royal";

export type DbAddress = {
  id: string;
  label: string;
  recipientName: string;
  street: string;
  landmark?: string;
  city: string;
  pincode: string;
  phone?: string;
  isDefault: boolean;
};

export type DbUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  membershipTier: MembershipTier;
  royalPoints: number;
  walletBalance: number;
  addresses: DbAddress[];
  /** Pending password reset: only the SHA-256 of the emailed token is stored. */
  passwordReset?: { tokenHash: string; expiresAt: string; requestedAt: string };
  /** Sessions issued before this moment are rejected (see getAuthenticatedUser). */
  passwordChangedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = Omit<DbUser, "passwordHash" | "passwordReset">;

export type MenuCuisineTag = "Rajasthani" | "North Indian" | "Chinese" | "Fast Food" | "Desserts";

export type DbMenuItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: Exclude<MenuCategoryId, "all">;
  categoryLabel: string;
  cuisineTag: MenuCuisineTag;
  priceINR: number | null;
  isPureVeg: boolean;
  isJainAvailable: boolean;
  isPopular: boolean;
  isChefSpecial: boolean;
  isAvailable: boolean;
  imageUrl: string;
  imageAlt: string;
  prepTimeMins: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type OrderStage =
  | "Order Confirmed"
  | "Preparing in Kitchen"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type OrderPaymentMethod = "UPI" | "Card" | "Wallet" | "COD";
export type OrderPaymentStatus = "Pending" | "Paid" | "Refunded";

export type DbOrderItem = {
  menuItemId: string;
  title: string;
  priceINR: number;
  qty: number;
  imageUrl: string;
};

export type DbOrderTimelineEntry = {
  stage: OrderStage;
  timestamp: string;
  note: string;
};

export type DbOrder = {
  id: string;
  orderNumber: string;
  userId: string | null;
  storeId: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: "delivery" | "pickup";
  items: DbOrderItem[];
  totalINR: number;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  deliveryAddress: string;
  status: OrderStage;
  riderDetails: {
    name: string;
    phone: string;
    etaMins: number;
  } | null;
  timeline: DbOrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
};

export type DbStore = {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  address: string;
  pincode: string;
  phone: string;
  openingHours: string;
  statusBadge: string;
  isOpen: boolean;
  rating: number;
  reviewCountLabel: string;
  distanceLabel: string;
  amenities: string[];
  filters: ("dine-in" | "takeaway-delivery" | "banquet-hall" | "rooftop-dining")[];
  mapPosition: { xPct: number; yPct: number };
  mapsUrl: string;
  imageUrl: string;
  imageAlt: string;
  createdAt: string;
  updatedAt: string;
};

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export type DbBooking = {
  id: string;
  bookingRef: string;
  type: "Table" | "Banquet";
  storeId: string;
  storeName: string;
  guestName: string;
  phone: string;
  email?: string;
  date: string;
  timeSlot: string;
  guestsCount: number;
  eventType?: string;
  notes?: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

export type DbBlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMarkdown: string;
  sections?: BlogArticleSection[];
  coverImage: string;
  detailHeroImageUrl?: string;
  imageAlt: string;
  categoryId: Exclude<BlogCategoryId, "all">;
  categoryLabel: string;
  tags: Exclude<BlogCategoryId, "all">[];
  detailEyebrow: string;
  breadcrumbShort: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  authorAvatarUrl: string;
  readTimeMins: number;
  rating: string;
  commentCount: number;
  isFeatured: boolean;
  publishedAt: string;
  linkedDishId: string | null;
  linkedDishTitle?: string;
  createdAt: string;
  updatedAt: string;
};

export type DbComment = {
  id: string;
  postId: string;
  postSlug: string;
  userId: string | null;
  authorName: string;
  body: string;
  createdAt: string;
};

export type DbJob = {
  id: string;
  title: string;
  department: Exclude<CareerDepartmentId, "all">;
  departmentLabel: string;
  employmentType: string;
  location: string;
  isCityWide?: boolean;
  experience: string;
  description: string;
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApplicationStatus = "New" | "Shortlisted" | "Interview" | "Hired" | "Rejected";

export type DbApplication = {
  id: string;
  applicationRef: string;
  jobId: string | null;
  jobTitle?: string;
  preferredDepartment: string;
  applicantName: string;
  email: string;
  phone: string;
  experienceSummary?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  message: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
};

export type DbFaq = {
  id: string;
  question: string;
  answer: string;
  category: Exclude<FaqCategoryId, "all">;
  categoryLabel: string;
  keywords: string[];
  orderIndex: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DbSubscriber = {
  id: string;
  email: string;
  subscribedAt: string;
};

export type DbNotification = {
  id: string;
  channel: "order" | "booking" | "application" | "newsletter" | "account";
  recipient: string;
  subject: string;
  message: string;
  createdAt: string;
};

export type DatabaseSchema = {
  users: DbUser[];
  menuItems: DbMenuItem[];
  orders: DbOrder[];
  stores: DbStore[];
  bookings: DbBooking[];
  posts: DbBlogPost[];
  comments: DbComment[];
  jobs: DbJob[];
  applications: DbApplication[];
  faqs: DbFaq[];
  subscribers: DbSubscriber[];
  notifications: DbNotification[];
};
