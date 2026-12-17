import type { Metadata } from "next";
import { Suspense } from "react";
import { FaqClient } from "@/components/faq/FaqClient";
import { Container } from "@/components/ui/Container";
import { normalizeFaqCategory } from "@/data/faq-content";
import { getLiveFaqs } from "@/lib/backend/queries";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Jaipur Rasoi Help Center",
  description:
    "Answers about Jaipur Rasoi delivery hours, pure-veg & Jain dishes, table & banquet reservations, payments, and wedding catering in Jaipur.",
};

async function FaqContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string | string[] }>;
}) {
  const [params, faqs] = await Promise.all([
    searchParamsPromise,
    getLiveFaqs(),
  ]);
  const rawCat = Array.isArray(params.category) ? params.category[0] : params.category;
  const initialCategory = normalizeFaqCategory(rawCat);
  return <FaqClient initialCategory={initialCategory} initialFaqs={faqs} />;
}

export default function FaqPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="py-12">
          <Container>
            <div className="h-64 animate-pulse rounded-3xl border border-border bg-surface p-6 shadow-card" />
          </Container>
        </main>
      }
    >
      <FaqContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
