import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { blogCategoryFilters, type BlogCategoryId } from "@/data/blog-content";
import { jsonError, NO_STORE_HEADERS, requireAdminUser } from "@/lib/backend/http";
import {
  mapDbPostToBlogPost,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const db = await readDatabase();
  const dbPost = db.posts.find((p) => p.slug === slug || p.id === slug);

  if (!dbPost) {
    return jsonError("Blog article not found.", 404);
  }

  const comments = db.comments
    .filter((c) => c.postSlug === dbPost.slug || c.postId === dbPost.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json(
    {
      ok: true,
      dbPost,
      post: mapDbPostToBlogPost(dbPost),
      comments,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { slug } = await context.params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;

  const updated = await mutateDatabase((draft) => {
    const post = draft.posts.find((p) => p.slug === slug || p.id === slug);
    if (!post) return null;

    if (typeof body.title === "string" && body.title.trim()) {
      post.title = body.title.trim();
      post.breadcrumbShort = post.title.slice(0, 32);
    }
    if (typeof body.excerpt === "string" && body.excerpt.trim()) {
      post.excerpt = body.excerpt.trim();
    }
    if (typeof body.contentMarkdown === "string" && body.contentMarkdown.trim()) {
      post.contentMarkdown = body.contentMarkdown.trim();
      post.sections = undefined; // force fresh markdown rendering
    }
    if (typeof body.categoryId === "string" && body.categoryId.trim()) {
      const catId = body.categoryId.trim() as Exclude<BlogCategoryId, "all">;
      post.categoryId = catId;
      post.categoryLabel =
        blogCategoryFilters.find((c) => c.id === catId)?.label ?? post.categoryLabel;
      post.tags = [catId];
    }
    if (typeof body.isFeatured === "boolean") {
      if (body.isFeatured) {
        for (const p of draft.posts) p.isFeatured = false;
      }
      post.isFeatured = body.isFeatured;
    }
    if (typeof body.coverImage === "string" && body.coverImage.trim()) {
      post.coverImage = body.coverImage.trim();
      post.detailHeroImageUrl = body.coverImage.trim();
    }
    if (body.linkedDishId !== undefined) {
      const dishId = typeof body.linkedDishId === "string" ? body.linkedDishId.trim() : null;
      post.linkedDishId = dishId || null;
      if (dishId) {
        const dish = draft.menuItems.find((m) => m.id === dishId || m.slug === dishId);
        if (dish) post.linkedDishTitle = dish.title;
      }
    }
    if (body.readTimeMins !== undefined && Number.isFinite(Number(body.readTimeMins))) {
      post.readTimeMins = Math.max(1, Math.round(Number(body.readTimeMins)));
    }
    post.updatedAt = new Date().toISOString();
    return post;
  });

  if (!updated) return jsonError("Blog article not found.", 404);

  revalidateTag("posts", "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${updated.slug}`);

  return NextResponse.json(
    { ok: true, dbPost: updated, post: mapDbPostToBlogPost(updated) },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const auth = await requireAdminUser(request);
  if (auth.errorResponse) return auth.errorResponse;
  const { slug } = await context.params;

  const deletedSlug = await mutateDatabase((draft) => {
    const idx = draft.posts.findIndex((p) => p.slug === slug || p.id === slug);
    if (idx === -1) return null;
    const removed = draft.posts[idx];
    draft.posts.splice(idx, 1);
    return removed.slug;
  });

  if (!deletedSlug) return jsonError("Blog article not found.", 404);

  revalidateTag("posts", "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${deletedSlug}`);

  return NextResponse.json(
    { ok: true, deletedSlug },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
