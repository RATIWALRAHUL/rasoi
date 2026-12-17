import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  faqCategoryFilters,
  normalizeFaqCategory,
  type FaqCategoryId,
} from "@/data/faq-content";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import { mapDbFaqToFaqItem, mutateDatabase } from "@/lib/backend/store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const updated = await mutateDatabase((draft) => {
    const faq = draft.faqs.find((f) => f.id === id);
    if (!faq) return null;

    if (typeof body.question === "string" && body.question.trim()) {
      faq.question = body.question.trim();
    }
    if (typeof body.answer === "string" && body.answer.trim()) {
      faq.answer = body.answer.trim();
    }
    if (typeof body.category === "string" && body.category.trim()) {
      const norm = normalizeFaqCategory(body.category);
      if (norm !== "all") {
        faq.category = norm as Exclude<FaqCategoryId, "all">;
        faq.categoryLabel =
          faqCategoryFilters.find((c) => c.id === norm)?.label ?? faq.categoryLabel;
      }
    }
    if (body.orderIndex !== undefined && Number.isFinite(Number(body.orderIndex))) {
      faq.orderIndex = Math.max(1, Math.round(Number(body.orderIndex)));
    }
    if (typeof body.isActive === "boolean") {
      faq.isActive = body.isActive;
    }
    if (Array.isArray(body.keywords)) {
      faq.keywords = body.keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean);
    }
    faq.updatedAt = new Date().toISOString();
    return faq;
  });

  if (!updated) return jsonError("FAQ item not found.", 404);

  revalidateTag("faqs", "max");
  revalidatePath("/faq");

  return NextResponse.json(
    { ok: true, dbFaq: updated, faq: mapDbFaqToFaqItem(updated) },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const deleted = await mutateDatabase((draft) => {
    const idx = draft.faqs.findIndex((f) => f.id === id);
    if (idx === -1) return false;
    draft.faqs.splice(idx, 1);
    return true;
  });

  if (!deleted) return jsonError("FAQ item not found.", 404);

  revalidateTag("faqs", "max");
  revalidatePath("/faq");

  return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: NO_STORE_HEADERS });
}
