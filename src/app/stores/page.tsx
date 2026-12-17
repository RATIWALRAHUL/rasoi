import type { Metadata } from "next";
import { StoresPageClient } from "@/components/stores/StoresPageClient";
import { getLiveStores } from "@/lib/backend/queries";

export const metadata: Metadata = {
  title: "Our Stores in Jaipur | Jaipur Rasoi",
  description:
    "Visit Jaipur Rasoi outlets in Malviya Nagar and Vaishali Nagar for authentic pure-veg Rajasthani dining, banquet halls, and takeaway across Jaipur.",
};

export default async function StoresPage() {
  const stores = await getLiveStores();
  return <StoresPageClient initialOutlets={stores} />;
}
