import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  faqCategoryFilters,
  normalizeFaqCategory,
  type FaqCategoryId,
} from "@/data/faq-content";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  mapDbFaqToFaqItem,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbFaq } from "@/lib/backend/types";

export async function GET(request: NextRequest) {
  const categoryParam = normalizeFaqCategory(
    request.nextUrl.searchParams.get("category") ?? undefined,
  );
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const includeInactive = request.nextUrl.searchParams.get("includeInactive") === "true";

  const db = await readDatabase();
  const dbFaqs = db.faqs
    .filter((f) => {
      if (!includeInactive && !f.isActive) return false;
      if (categoryParam !== "all" && f.category !== categoryParam) return false;
      if (q) {
        const hay = `${f.question} ${f.answer} ${f.keywords.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.orderIndex - b.orderIndex);

  return NextResponse.json(
    {
      ok: true,
      faqs: dbFaqs.map(mapDbFaqToFaqItem),
      dbFaqs,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const question = typeof body.question === "string" ? body.question.trim() : "";
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  const normalizedCat = normalizeFaqCategory(
    typeof body.category === "string" ? body.category : "orders-delivery",
  );
  const category: Exclude<FaqCategoryId, "all"> =
    normalizedCat === "all" ? "orders-delivery" : normalizedCat;

  if (question.length < 5 || answer.length < 10) {
    return jsonError("Question and answer are required.", 400);
  }

  const categoryLabel =
    faqCategoryFilters.find((c) => c.id === category)?.label ?? "Orders & Delivery";
  const keywords = Array.isArray(body.keywords)
    ? body.keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
    : question
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 6);

  const now = new Date().toISOString();

  const created = await mutateDatabase((draft) => {
    const maxOrder = draft.faqs.reduce((m, f) => Math.max(m, f.orderIndex), 0);
    const faq: DbFaq = {
      id: `faq-${Date.now()}`,
      question,
      answer,
      category,
      categoryLabel,
      keywords,
      orderIndex:
        body.orderIndex !== undefined && Number.isFinite(Number(body.orderIndex))
          ? Math.max(1, Math.round(Number(body.orderIndex)))
          : maxOrder + 1,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      createdAt: now,
      updatedAt: now,
    };
    draft.faqs.push(faq);
    return faq;
  });

  revalidateTag("faqs", "max");
  revalidatePath("/faq");

  return NextResponse.json(
    { ok: true, dbFaq: created, faq: mapDbFaqToFaqItem(created) },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
