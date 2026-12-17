import type { Metadata } from "next";
import Link from "next/link";
import { ActiveOrderTrackingCard } from "@/components/profile/ActiveOrderTrackingCard";

export const metadata: Metadata = {
  title: "Customer Tracking Preview | Jaipur Rasoi Admin",
  robots: { index: false },
};

// Order numbers are unknown at build time, so render on request instead of prerendering.
export const instant = false;

// Admin-only preview: the order API returns any order to staff/admin sessions, nothing to others.
export default async function AdminTrackingPreviewPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const orderNumber = decodeURIComponent((await params).orderNumber);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/admin" className="text-sm font-semibold text-muted hover:text-brand">
        ← Back to Admin
      </Link>
      <p className="mb-6 mt-3 text-[13px] text-muted">
        This is exactly what the customer sees for order #{orderNumber}.
      </p>
      <ActiveOrderTrackingCard orderNumber={orderNumber} />
    </main>
  );
}
