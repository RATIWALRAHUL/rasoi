import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { blogCategoryFilters, type BlogCategoryId } from "@/data/blog-content";
import {
  jsonError,
  NO_STORE_HEADERS,
  requireAdminUser,
  slugify,
} from "@/lib/backend/http";
import {
  mapDbPostToBlogPost,
  mutateDatabase,
  readDatabase,
} from "@/lib/backend/store";
import type { DbBlogPost } from "@/lib/backend/types";

const ALLOWED_BLOG_CATEGORIES = new Set<Exclude<BlogCategoryId, "all">>([
  "authentic-recipes",
  "rajasthani-culture",
  "chefs-secrets",
  "spice-guide",
  "food-stories",
]);

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category")?.trim() || "all";
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

  const db = await readDatabase();
  const filtered = db.posts.filter((post) => {
    if (category !== "all") {
      const catMatches =
        post.categoryId === category ||
        post.tags.includes(category as Exclude<BlogCategoryId, "all">);
      if (!catMatches) return false;
    }
    if (q) {
      const hay = `${post.title} ${post.excerpt} ${post.categoryLabel} ${post.authorName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json(
    {
      ok: true,
      posts: filtered.map(mapDbPostToBlogPost),
      dbPosts: filtered,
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

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const contentMarkdown =
    typeof body.contentMarkdown === "string" ? body.contentMarkdown.trim() : "";
  const catRaw =
    typeof body.categoryId === "string" ? body.categoryId.trim() : "authentic-recipes";
  const categoryId: Exclude<BlogCategoryId, "all"> = ALLOWED_BLOG_CATEGORIES.has(
    catRaw as Exclude<BlogCategoryId, "all">,
  )
    ? (catRaw as Exclude<BlogCategoryId, "all">)
    : "authentic-recipes";

  if (title.length < 4 || excerpt.length < 10) {
    return jsonError("Article title and excerpt are required.", 400);
  }

  const catLabel =
    blogCategoryFilters.find((c) => c.id === categoryId)?.label ?? "Authentic Recipes";
  const baseSlug = slugify(
    typeof body.slug === "string" && body.slug.trim() ? body.slug : title,
  );
  const now = new Date().toISOString();
  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const created = await mutateDatabase((draft) => {
    const uniqueSlug = draft.posts.some((p) => p.slug === baseSlug || p.id === baseSlug)
      ? `${baseSlug}-${randomBytes(2).toString("hex")}`
      : baseSlug;

    const isFeatured = Boolean(body.isFeatured);
    if (isFeatured) {
      for (const existing of draft.posts) {
        existing.isFeatured = false;
      }
    }

    const linkedDishId =
      typeof body.linkedDishId === "string" && body.linkedDishId.trim()
        ? body.linkedDishId.trim()
        : null;
    const matchedDish = linkedDishId
      ? draft.menuItems.find((m) => m.id === linkedDishId || m.slug === linkedDishId)
      : undefined;

    const post: DbBlogPost = {
      id: uniqueSlug,
      slug: uniqueSlug,
      title,
      excerpt,
      contentMarkdown:
        contentMarkdown ||
        `${excerpt}\n\n## Royal Rajasthani Preparation\nPrepared fresh using traditional roasted spices and pure desi ghee at Jaipur Rasoi.`,
      coverImage:
        typeof body.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage.trim()
          : "/images/blog/dal-baati-story.webp",
      detailHeroImageUrl:
        typeof body.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage.trim()
          : "/images/blog/dal-baati-story.webp",
      imageAlt: `${title} — Jaipur Rasoi culinary story`,
      categoryId,
      categoryLabel: catLabel,
      tags: [categoryId],
      detailEyebrow:
        typeof body.detailEyebrow === "string" && body.detailEyebrow.trim()
          ? body.detailEyebrow.trim().toUpperCase()
          : catLabel.toUpperCase(),
      breadcrumbShort: title.slice(0, 32),
      authorName:
        typeof body.authorName === "string" && body.authorName.trim()
          ? body.authorName.trim()
          : "Chef Rajeshwar Rathore",
      authorRole:
        typeof body.authorRole === "string" && body.authorRole.trim()
          ? body.authorRole.trim()
          : "Executive Chef",
      authorBio:
        "30+ years preserving traditional Marwari and Jaipur royal culinary heritage.",
      authorAvatarUrl: "/images/restaurant/chef.webp",
      readTimeMins: Number.isFinite(Number(body.readTimeMins))
        ? Math.max(1, Math.round(Number(body.readTimeMins)))
        : 5,
      rating: "4.9",
      commentCount: 0,
      isFeatured,
      publishedAt:
        typeof body.publishedAt === "string" && body.publishedAt.trim()
          ? body.publishedAt.trim()
          : formattedDate,
      linkedDishId: matchedDish?.id ?? linkedDishId,
      linkedDishTitle:
        typeof body.linkedDishTitle === "string" && body.linkedDishTitle.trim()
          ? body.linkedDishTitle.trim()
          : matchedDish?.title,
      createdAt: now,
      updatedAt: now,
    };

    draft.posts.unshift(post);
    return post;
  });

  revalidateTag("posts", "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${created.slug}`);

  return NextResponse.json(
    { ok: true, dbPost: created, post: mapDbPostToBlogPost(created) },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
