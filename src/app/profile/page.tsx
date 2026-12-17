import type { Metadata } from "next";
import { ProfileDashboardClient } from "@/components/profile/ProfileDashboardClient";

const title = "My Profile | Jaipur Rasoi Customer Dashboard";
const description =
  "Track active Jaipur Rasoi orders, manage saved delivery addresses, reorder favourite Rajasthani dishes, and view rewards.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/profile" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/profile",
    siteName: "Jaipur Rasoi",
  },
};

export default function ProfilePage() {
  return <ProfileDashboardClient />;
}
