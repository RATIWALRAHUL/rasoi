import type { IconName } from "@/components/ui/Icon";
import type {
  DbApplication,
  DbBlogPost,
  DbBooking,
  DbFaq,
  DbJob,
  DbMenuItem,
  DbNotification,
  DbOrder,
  DbStore,
  DbSubscriber,
} from "@/lib/backend/types";

export type AdminSectionId =
  | "overview"
  | "orders"
  | "deliveries"
  | "menu"
  | "stores"
  | "blog"
  | "careers"
  | "faq";

export const ADMIN_NAV_ITEMS: {
  id: AdminSectionId;
  label: string;
  shortLabel: string;
  icon: IconName;
}[] = [
  { id: "overview", label: "Overview", shortLabel: "Overview", icon: "trending-up" },
  { id: "orders", label: "Live Orders & Timeline", shortLabel: "Live Orders", icon: "bike" },
  { id: "deliveries", label: "Delivery Locations", shortLabel: "Deliveries", icon: "pin" },
  { id: "menu", label: "Menu Manager", shortLabel: "Menu", icon: "cloche" },
  { id: "stores", label: "Stores & Bookings", shortLabel: "Stores", icon: "store" },
  { id: "blog", label: "Blog & Recipes", shortLabel: "Blog", icon: "bookmark" },
  { id: "careers", label: "Careers & Resumes", shortLabel: "Careers", icon: "briefcase" },
  { id: "faq", label: "FAQ Manager", shortLabel: "FAQs", icon: "message-circle" },
];

export type AdminOverviewKpis = {
  todayRevenueINR: number;
  totalOrdersCount: number;
  activeOrdersCount: number;
  pendingBookingsCount: number;
  newApplicationsCount: number;
  openJobsCount: number;
  totalMenuCount: number;
  availableMenuCount: number;
  publishedPostsCount: number;
  activeFaqsCount: number;
  subscribersCount: number;
};

export type AdminDashboardData = {
  kpis: AdminOverviewKpis;
  orders: DbOrder[];
  menuItems: DbMenuItem[];
  stores: DbStore[];
  bookings: DbBooking[];
  posts: DbBlogPost[];
  jobs: DbJob[];
  applications: DbApplication[];
  faqs: DbFaq[];
  subscribers: DbSubscriber[];
  notifications: DbNotification[];
};

export async function uploadAdminAsset(
  file: File,
  kind: "image" | "resume",
): Promise<{ ok: true; url: string; fileName: string } | { ok: false; error: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);
  const res = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });
  const data = (await res.json()) as {
    ok?: boolean;
    url?: string;
    fileName?: string;
    error?: string;
  };
  if (!res.ok || !data.url) {
    return { ok: false, error: data.error ?? "Upload failed." };
  }
  return {
    ok: true,
    url: data.url,
    fileName: data.fileName ?? file.name,
  };
}
