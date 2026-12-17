import { NextResponse, type NextRequest } from "next/server";
import { NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { readDatabase } from "@/lib/backend/store";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  const storeId = request.nextUrl.searchParams.get("storeId")?.trim() || "";
  const db = await readDatabase();

  const orders = storeId && storeId !== "all"
    ? db.orders.filter((o) => o.storeId === storeId)
    : db.orders;
  const bookings = storeId && storeId !== "all"
    ? db.bookings.filter((b) => b.storeId === storeId)
    : db.bookings;

  const revenueOrders = orders.filter((o) => o.status !== "Cancelled");
  const totalRevenueINR = revenueOrders.reduce((sum, o) => sum + o.totalINR, 0);
  const activeOrdersCount = orders.filter(
    (o) =>
      o.status === "Order Confirmed" ||
      o.status === "Preparing in Kitchen" ||
      o.status === "Out for Delivery",
  ).length;
  const pendingBookingsCount = bookings.filter((b) => b.status === "Pending").length;
  const newApplicationsCount = db.applications.filter((a) => a.status === "New").length;

  return NextResponse.json(
    {
      ok: true,
      kpis: {
        todayRevenueINR: totalRevenueINR,
        totalOrdersCount: orders.length,
        activeOrdersCount,
        pendingBookingsCount,
        newApplicationsCount,
        openJobsCount: db.jobs.filter((j) => j.isOpen).length,
        totalMenuCount: db.menuItems.length,
        availableMenuCount: db.menuItems.filter((m) => m.isAvailable).length,
        publishedPostsCount: db.posts.length,
        activeFaqsCount: db.faqs.filter((f) => f.isActive).length,
        subscribersCount: db.subscribers.length,
      },
      recentOrders: orders.slice(0, 8),
      recentBookings: bookings.slice(0, 6),
      recentNotifications: db.notifications.slice(0, 12),
    },
    { headers: NO_STORE_HEADERS },
  );
}
