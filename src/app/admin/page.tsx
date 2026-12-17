import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Command Center | Jaipur Rasoi",
  description:
    "Manage Jaipur Rasoi live order timelines, pure-veg menu catalog, outlets, table & banquet bookings, blog recipes, careers, and FAQs.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
