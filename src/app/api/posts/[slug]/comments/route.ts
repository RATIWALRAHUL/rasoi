import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  jsonError,
  NO_STORE_HEADERS,
} from "@/lib/backend/http";
import { mutateDatabase, readDatabase } from "@/lib/backend/store";
import type { DbComment } from "@/lib/backend/types";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const db = await readDatabase();
  const post = db.posts.find((p) => p.slug === slug || p.id === slug);
  if (!post) return jsonError("Blog article not found.", 404);

  const comments = db.comments
    .filter((c) => c.postSlug === post.slug || c.postId === post.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json(
    { ok: true, comments, commentCount: post.commentCount },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const user = await getAuthenticatedUser(request);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const text = typeof body.body === "string" ? body.body.trim() : typeof body.comment === "string" ? body.comment.trim() : "";
  const authorName =
    (typeof body.authorName === "string" && body.authorName.trim()) ||
    user?.name ||
    "Guest Foodie";

  if (text.length < 3) {
    return jsonError("Please enter a comment of at least 3 characters.", 400);
  }

  const res = await mutateDatabase((draft) => {
    const post = draft.posts.find((p) => p.slug === slug || p.id === slug);
    if (!post) return null;

    const entry: DbComment = {
      id: `cmt-${Date.now()}`,
      postId: post.id,
      postSlug: post.slug,
      userId: user?.id ?? null,
      authorName,
      body: text,
      createdAt: new Date().toISOString(),
    };

    draft.comments.unshift(entry);
    post.commentCount += 1;
    post.updatedAt = entry.createdAt;

    return { comment: entry, postSlug: post.slug, commentCount: post.commentCount };
  });

  if (!res) return jsonError("Blog article not found.", 404);

  revalidateTag("posts", "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${res.postSlug}`);

  return NextResponse.json(
    {
      ok: true,
      comment: res.comment,
      commentCount: res.commentCount,
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
