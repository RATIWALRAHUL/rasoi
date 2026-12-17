"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { uploadAdminAsset } from "@/components/admin/admin-types";
import { Icon } from "@/components/ui/Icon";
import { blogCategoryFilters, type BlogCategoryId } from "@/data/blog-content";
import type { DbBlogPost, DbMenuItem } from "@/lib/backend/types";

type PostFormState = {
  slug: string | null;
  title: string;
  categoryId: Exclude<BlogCategoryId, "all">;
  excerpt: string;
  contentMarkdown: string;
  readTimeMins: string;
  coverImage: string;
  linkedDishId: string;
  isFeatured: boolean;
};

const EMPTY_POST: PostFormState = {
  slug: null,
  title: "",
  categoryId: "authentic-recipes",
  excerpt: "",
  contentMarkdown: "",
  readTimeMins: "5",
  coverImage: "/images/blog/dal-baati-story.webp",
  linkedDishId: "rajasthani-thali",
  isFeatured: false,
};

export function BlogCmsPanel({
  posts,
  menuItems,
  onRefresh,
}: {
  posts: DbBlogPost[];
  menuItems: DbMenuItem[];
  onRefresh: () => Promise<void>;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PostFormState>(EMPTY_POST);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_POST);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (post: DbBlogPost) => {
    setForm({
      slug: post.slug,
      title: post.title,
      categoryId: post.categoryId,
      excerpt: post.excerpt,
      contentMarkdown: post.contentMarkdown,
      readTimeMins: String(post.readTimeMins),
      coverImage: post.coverImage,
      linkedDishId: post.linkedDishId ?? "",
      isFeatured: post.isFeatured,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAdminAsset(file, "image");
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setForm((p) => ({ ...p, coverImage: res.url }));
      setFeedback(`Uploaded cover image: ${res.fileName}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url = form.slug
        ? `/api/posts/${encodeURIComponent(form.slug)}`
        : "/api/posts";
      const res = await fetch(url, {
        method: form.slug ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          categoryId: form.categoryId,
          excerpt: form.excerpt.trim(),
          contentMarkdown: form.contentMarkdown.trim(),
          readTimeMins: Number(form.readTimeMins) || 5,
          coverImage: form.coverImage.trim(),
          linkedDishId: form.linkedDishId || null,
          isFeatured: form.isFeatured,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to save blog article.");
        return;
      }
      setFeedback(form.slug ? `Updated "${form.title}".` : `Published "${form.title}"!`);
      setFormOpen(false);
      await onRefresh();
    } catch {
      setError("Network error saving story.");
    } finally {
      setSaving(false);
    }
  };

  const setFeatured = async (post: DbBlogPost) => {
    const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: true }),
    });
    if (res.ok) {
      setFeedback(`"${post.title}" set as Featured Story.`);
      await onRefresh();
    }
  };

  const deletePost = async (post: DbBlogPost) => {
    const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback(`Deleted article "${post.title}".`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-brand">
            Blog &amp; Culinary Stories ({posts.length})
          </h2>
          <p className="text-[13px] text-muted">
            Publish royal recipes, pick the featured hero article, and link menu dishes for sidebar upsell
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {feedback && (
            <span
              role="status"
              className="rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12px] font-semibold text-[#1d6b34]"
            >
              {feedback}
            </span>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand hover:bg-saffron-hover"
          >
            <Icon name="plus" className="size-4" />
            <span>Write New Story</span>
          </button>
        </div>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-saffron-hover/50 bg-callout/45 p-6 shadow-card"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-brand">
              {form.slug ? "Edit Culinary Article" : "Publish Culinary Story"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="grid size-8 cursor-pointer place-items-center rounded-full bg-surface text-brand"
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#fdece8] px-3.5 py-2 text-xs font-semibold text-[#9b2b14]">
              {error}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Article Title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand sm:col-span-2"
            />
            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  categoryId: e.target.value as Exclude<BlogCategoryId, "all">,
                }))
              }
              className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
            >
              {blogCategoryFilters
                .filter((c) => c.id !== "all")
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
            </select>
            <select
              value={form.linkedDishId}
              onChange={(e) => setForm((p) => ({ ...p, linkedDishId: e.target.value }))}
              aria-label="Linked menu dish"
              className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
            >
              <option value="">No Linked Dish</option>
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  Order Widget: {m.title}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            required
            placeholder="Short 1–2 sentence excerpt"
            value={form.excerpt}
            onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
            className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-brand"
          />

          <textarea
            rows={4}
            placeholder="Full recipe or story content (use ## Heading for sections)..."
            value={form.contentMarkdown}
            onChange={(e) => setForm((p) => ({ ...p, contentMarkdown: e.target.value }))}
            className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand"
          />

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Cover Image URL"
              value={form.coverImage}
              onChange={(e) => setForm((p) => ({ ...p, coverImage: e.target.value }))}
              className="h-11 min-w-[200px] flex-1 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-brand bg-surface px-4 text-xs font-semibold text-brand hover:bg-canvas">
              <Icon name="upload" className="size-4" />
              <span>{uploading ? "Uploading..." : "Upload Cover"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => void handleImageUpload(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-brand">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
              />
              <span>Featured Hero Story</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="h-11 cursor-pointer rounded-full bg-brand px-6 text-[13px] font-semibold text-white hover:bg-cocoa"
            >
              {saving ? "Publishing..." : form.slug ? "Save Article" : "Publish Article"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <article
            key={post.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="relative aspect-[16/10] w-full max-w-64 shrink-0 sm:w-28 overflow-hidden rounded-xl border border-border bg-tile-sand">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  width={180}
                  height={112}
                  className="size-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
                    {post.categoryLabel} · {post.readTimeMins} min
                  </span>
                  {post.isFeatured && (
                    <span className="rounded-full bg-saffron px-2.5 py-0.5 text-[10px] font-bold uppercase text-brand">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="mt-1 line-clamp-2 font-display text-[15.5px] font-semibold leading-snug text-brand">
                  {post.title}
                </h3>
                <p className="mt-1 text-[12px] text-muted">
                  Comments: {post.commentCount} · Linked Dish:{" "}
                  <strong className="text-brand">{post.linkedDishTitle ?? "None"}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <div className="flex items-center gap-2">
                {!post.isFeatured && (
                  <button
                    type="button"
                    onClick={() => void setFeatured(post)}
                    className="h-8 cursor-pointer rounded-full bg-callout px-3 text-[11.5px] font-semibold text-brand hover:bg-saffron"
                  >
                    Set Featured
                  </button>
                )}
                <Link
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 text-[11.5px] font-semibold text-brand hover:bg-canvas"
                >
                  <span>View</span>
                  <Icon name="arrow-up-right" className="size-3" />
                </Link>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-canvas px-3 text-[11.5px] font-semibold text-brand hover:bg-callout"
                >
                  <Icon name="pencil" className="size-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void deletePost(post)}
                  aria-label={`Delete ${post.title}`}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#c83e21]/25 text-[#9b2b14] hover:bg-[#fdece8]"
                >
                  <Icon name="trash" className="size-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
