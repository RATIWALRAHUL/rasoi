"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BlogNewsletterBanner } from "@/components/blog/BlogNewsletterBanner";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { blogPosts, type BlogPost } from "@/data/blog-content";
import type { DbComment } from "@/lib/backend/types";
import { formatInr } from "@/lib/menu/pricing";

type PostedComment = {
  id: string;
  author: string;
  dateLabel: string;
  text: string;
};

function mapDbComment(c: DbComment): PostedComment {
  const dt = new Date(c.createdAt);
  const label = Number.isNaN(dt.getTime())
    ? "Recently"
    : dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return {
    id: c.id,
    author: c.authorName,
    dateLabel: label,
    text: c.body,
  };
}

export function BlogDetailClient({
  post,
  initialComments = [],
  allPosts = blogPosts,
}: {
  post: BlogPost;
  initialComments?: DbComment[];
  allPosts?: BlogPost[];
}) {
  const { user } = useAuth();
  const { catalogItems, addToCart, pendingItemIds } = useStore();

  const [copiedLink, setCopiedLink] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [postedComments, setPostedComments] = useState<PostedComment[]>(() =>
    initialComments.map(mapDbComment),
  );

  const pairedItem =
    catalogItems.find((item) => item.id === post.pairedMenuItemId) ?? catalogItems[0];
  const isAddingDish = pairedItem ? pendingItemIds.has(`cart:${pairedItem.id}`) : false;

  const relatedPosts = allPosts
    .filter((candidate) => candidate.slug !== post.slug)
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = commentDraft.trim();
    if (cleaned.length < 3) {
      setCommentError("Please enter a short thought (at least 3 characters).");
      return;
    }
    setCommentError(null);
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: user?.fullName ?? "Rahul Kumawat",
          body: cleaned,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        comment?: DbComment;
        commentCount?: number;
      };
      if (!res.ok || !data.comment) {
        setCommentError(data.error ?? "Unable to save comment right now.");
        return;
      }
      setPostedComments((prev) => [
        {
          id: data.comment!.id,
          author: data.comment!.authorName,
          dateLabel: "Just now",
          text: data.comment!.body,
        },
        ...prev,
      ]);
      if (typeof data.commentCount === "number") {
        setCommentCount(data.commentCount);
      } else {
        setCommentCount((c) => c + 1);
      }
      setCommentDraft("");
    } catch {
      setCommentError("Unable to reach server. Please retry in a moment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const shareText = encodeURIComponent(`${post.title} — Jaipur Rasoi`);

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-[13px] font-medium text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="text-brand/80 transition-colors hover:text-brand hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li>
              <Link href="/blog" className="text-brand/80 transition-colors hover:text-brand hover:underline">
                Blog
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li className="text-muted">{post.categoryLabel}</li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li aria-current="page" className="font-semibold text-brand">
              {post.breadcrumbShort}
            </li>
          </ol>
        </nav>

        {/* Article Header */}
        <header className="mt-3 max-w-4xl">
          <span className="inline-block rounded-full bg-saffron px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
            {post.detailEyebrow}
          </span>

          <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
            {post.title}
          </h1>

          <p className="mt-3 text-[15px] leading-[1.65] text-body sm:text-base">
            {post.excerpt}
          </p>

          {/* Author & Social Share Row */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div className="flex items-center gap-3">
              <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-border bg-callout">
                <Image
                  src={post.authorAvatarUrl}
                  alt={post.authorName}
                  width={40}
                  height={40}
                  className="size-full object-cover object-top"
                />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-brand">
                  By {post.authorName} • <span className="font-medium text-body">{post.authorRole}</span>
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-muted">
                  <span>{post.publishedDetailLabel}</span>
                  <span aria-hidden="true">•</span>
                  <span>{post.readTimeLabel}</span>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1 text-brand">
                    <Icon name="star" filled className="size-3.5 text-saffron-hover" />
                    <strong>{post.rating}</strong>
                    <span className="text-muted">
                      ({post.commentCount + postedComments.length} comments)
                    </span>
                  </span>
                </p>
              </div>
            </div>

            {/* Share Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-[12px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
              >
                <span>WhatsApp</span>
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-surface px-3.5 text-[12px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
              >
                <span>𝕏</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-[12px] font-semibold text-brand shadow-card transition-colors hover:bg-callout/45"
              >
                <Icon name={copiedLink ? "check" : "copy"} className="size-3.5" />
                <span>{copiedLink ? "Copied Link" : "Copy Link"}</span>
              </button>
              <button
                type="button"
                onClick={() => setBookmarked((b) => !b)}
                aria-pressed={bookmarked}
                aria-label={bookmarked ? "Remove article bookmark" : "Bookmark article"}
                className={`grid size-9 cursor-pointer place-items-center rounded-full border shadow-card transition-colors ${
                  bookmarked
                    ? "border-saffron-hover bg-callout text-brand"
                    : "border-border bg-surface text-brand hover:bg-callout/45"
                }`}
              >
                <Icon name="bookmark" filled={bookmarked} className="size-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main 2-Column Editorial + Sticky Sidebar */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left Article Prose */}
          <article className="min-w-0">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border bg-tile-sand shadow-card">
              <Image
                src={post.detailHeroImageUrl ?? post.imageUrl}
                alt={post.imageAlt}
                width={1080}
                height={675}
                priority
                sizes="(min-width: 1024px) 760px, 95vw"
                className="size-full object-cover"
              />
            </div>

            <p className="mt-6 text-[15px] leading-[1.65] text-body sm:text-base">
              {post.introParagraph}
            </p>

            {post.sections.map((section, idx) => (
              <div key={section.id}>
                <section id={section.id} className="mt-8 scroll-mt-24">
                  <h2 className="font-display text-2xl font-bold leading-snug text-brand">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="mt-3 text-[15px] leading-[1.65] text-body sm:text-base"
                    >
                      {p}
                    </p>
                  ))}
                </section>

                {/* Render pull quote cleanly right after Section 1 */}
                {idx === 0 && (
                  <blockquote className="mt-6 rounded-2xl border border-saffron-hover/35 border-l-4 border-l-saffron-hover bg-callout/80 px-6 py-5 shadow-card">
                    <p className="font-display text-lg font-semibold italic leading-relaxed text-brand">
                      {post.pullQuote.text}
                    </p>
                    <footer className="mt-2 text-[13px] font-semibold text-muted">
                      — {post.pullQuote.attribution}
                    </footer>
                  </blockquote>
                )}
              </div>
            ))}

            {/* Highlighted Heritage Dishes Trinity Strip */}
            <div className="mt-8 rounded-2xl border border-border bg-surface p-6 shadow-card">
              <h3 className="font-display text-lg font-semibold text-brand">
                {post.trinityTitle}
              </h3>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {post.trinityItems.map((item) => (
                  <li key={item.label} className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border bg-canvas p-1">
                      <Image
                        src={item.imageUrl}
                        alt={item.label}
                        width={48}
                        height={48}
                        className="size-full object-contain"
                      />
                    </div>
                    <span className="text-[13px] font-semibold leading-snug text-body">
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* You Might Also Like */}
            <section aria-labelledby="related-posts-heading" className="mt-12 md:mt-16">
              <h2
                id="related-posts-heading"
                className="font-display text-2xl font-bold text-brand"
              >
                You Might Also Like
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-tile-sand">
                      <Image
                        src={rel.imageUrl}
                        alt={rel.imageAlt}
                        width={320}
                        height={200}
                        sizes="(min-width: 640px) 240px, 92vw"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-brand group-hover:underline">
                        {rel.title}
                      </h3>
                      <p className="mt-2.5 text-[12px] font-medium text-muted">
                        {rel.readTimeLabel}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Comments & Thoughts */}
            <section aria-labelledby="comments-heading" className="mt-12 md:mt-16">
              <h2
                id="comments-heading"
                className="font-display text-2xl font-bold text-brand"
              >
                Comments &amp; Thoughts ({commentCount})
              </h2>

              <form onSubmit={handleCommentSubmit} noValidate className="mt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-full border-2 border-saffron-hover bg-saffron">
                    <Image
                      src="/images/avatars/rahul-gold.webp"
                      alt="Your avatar"
                      width={40}
                      height={40}
                      className="size-full object-cover"
                    />
                  </div>
                  <input
                    id="blog-comment-input"
                    type="text"
                    value={commentDraft}
                    onChange={(e) => {
                      setCommentDraft(e.target.value);
                      if (commentError) setCommentError(null);
                    }}
                    placeholder="Add your thoughts..."
                    aria-label="Add your thoughts"
                    className="h-11 min-w-0 flex-1 rounded-full border border-border bg-surface px-5 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand px-6 text-[13.5px] font-semibold text-white transition-all duration-200 hover:bg-cocoa disabled:opacity-60"
                  >
                    {submittingComment ? "Posting..." : "Post Comment"}
                  </button>
                </div>
                {commentError && (
                  <p role="alert" className="mt-2 pl-12 text-xs font-semibold text-[#9b2b14]">
                    {commentError}
                  </p>
                )}
              </form>

              {postedComments.length > 0 && (
                <ul className="mt-5 space-y-3">
                  {postedComments.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-2xl border border-border bg-surface p-5 text-[14px] shadow-card"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-semibold text-brand">{c.author}</strong>
                        <span className="text-[12px] text-muted">{c.dateLabel}</span>
                      </div>
                      <p className="mt-1.5 text-body">{c.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </article>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            {/* About the Author */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <h2 className="font-display text-lg font-semibold text-brand">
                About the Author
              </h2>
              <div className="mt-3 flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-border bg-callout">
                  <Image
                    src={post.authorAvatarUrl}
                    alt={post.authorName}
                    width={48}
                    height={48}
                    className="size-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[14px] font-semibold text-brand">
                    {post.authorName}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-muted">
                    {post.authorBio}
                  </p>
                </div>
              </div>
            </section>

            {/* Order This Dish Now */}
            {pairedItem && (
              <section className="rounded-2xl border border-border bg-surface p-5 shadow-card">
                <h2 className="font-display text-lg font-semibold text-brand">
                  Order This Dish Now
                </h2>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-canvas p-1">
                    <Image
                      src={pairedItem.imageUrl}
                      alt={pairedItem.name}
                      width={64}
                      height={64}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[14px] font-semibold leading-snug text-brand">
                      {post.pairedDishTitle}
                    </p>
                    <p className="mt-0.5 font-display text-[15px] font-bold text-brand">
                      {pairedItem.price !== null ? formatInr(pairedItem.price) : "Price on request"}
                    </p>
                    <button
                      type="button"
                      disabled={!pairedItem.isAvailable || isAddingDish}
                      onClick={() => void addToCart(pairedItem.id)}
                      className="mt-2.5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover disabled:opacity-50"
                    >
                      <span>{isAddingDish ? "Adding..." : "Order Now"}</span>
                      <Icon name="arrow" className="size-3.5" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Table of Contents */}
            <nav
              aria-label="Article table of contents"
              className="rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h2 className="font-display text-lg font-semibold text-brand">
                Table of Contents
              </h2>
              <ol className="mt-3 space-y-1.5 text-[13px] font-medium text-body">
                {post.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-xl px-2.5 py-1.5 transition-colors hover:bg-canvas hover:text-brand"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        </div>

        {/* Newsletter Footer CTA */}
        <BlogNewsletterBanner />
      </Container>
    </main>
  );
}
