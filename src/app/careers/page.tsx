import type { Metadata } from "next";
import { CareersPageClient } from "@/components/careers/CareersPageClient";
import { getLiveCareerOpenings } from "@/lib/backend/queries";

export const metadata: Metadata = {
  title: "Careers at Jaipur Rasoi | Join Our Royal Team",
  description:
    "Explore kitchen, hospitality, restaurant management, and delivery careers at Jaipur Rasoi outlets across Jaipur.",
};

export default async function CareersPage() {
  const openings = await getLiveCareerOpenings();
  return <CareersPageClient initialOpenings={openings} />;
}
