"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { BlogNewsletterBanner } from "@/components/blog/BlogNewsletterBanner";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import {
  blogCategoryFilters,
  blogPosts,
  type BlogCategoryId,
  type BlogPost,
} from "@/data/blog-content";

export function BlogListingClient({
  initialPosts = blogPosts,
}: {
  initialPosts?: BlogPost[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<BlogCategoryId>("all");

  const isDefaultOverview = activeCategory === "all" && searchQuery.trim() === "";

  const featuredPost = useMemo(
    () => initialPosts.find((p) => p.isFeatured) ?? initialPosts[0],
    [initialPosts],
  );

  const visibleArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialPosts.filter((post) => {
      if (isDefaultOverview && featuredPost && post.id === featuredPost.id) {
        return false;
      }
      const matchesCat =
        activeCategory === "all" ||
        post.categoryId === activeCategory ||
        post.tags.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        post.title,
        post.excerpt,
        post.categoryLabel,
        post.authorName,
        ...post.tags,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [activeCategory, featuredPost, initialPosts, isDefaultOverview, searchQuery]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <main id="main-content" className="py-10 md:py-12">
      <Container>
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-[13px] font-medium text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="text-brand/80 transition-colors hover:text-brand hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted/60">
              /
            </li>
            <li aria-current="page" className="font-semibold text-brand">
              Blog
            </li>
          </ol>
        </nav>

        {/* Hero Heading */}
        <div className="mt-3 max-w-3xl">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-brand md:text-4xl">
            Stories, Recipes &amp; Royal Culinary Heritage
          </h1>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-body sm:text-base">
            Explore traditional Rajasthani recipes, spice secrets, and Jaipur&apos;s rich food culture
          </p>
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search blog articles"
          className="mt-6 flex h-12 max-w-xl items-center gap-2 rounded-full border border-border bg-surface p-1 shadow-card transition-all duration-200 focus-within:ring-2 focus-within:ring-saffron"
        >
          <Icon name="search" className="ml-3.5 size-4.5 shrink-0 text-muted" />
          <input
            id="blog-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, recipes, or traditions..."
            aria-label="Search articles, recipes, or traditions"
            className="min-w-0 flex-1 bg-transparent px-1 text-[14px] font-medium text-brand placeholder:text-muted/75 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear blog search"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-brand"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
          >
            Search
          </button>
        </form>

        {/* Horizontal Category Filter Pills */}
        <div
          role="group"
          aria-label="Filter articles by category"
          className="mt-5 flex items-center gap-2.5 overflow-x-auto pb-1"
        >
          {blogCategoryFilters.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? "border-saffron bg-saffron text-brand shadow-card"
                    : "border-border bg-surface text-body hover:border-brand/25 hover:bg-callout/45 hover:text-brand"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Section B: Featured Story Hero Card */}
        {isDefaultOverview && (
          <section aria-labelledby="featured-story-heading" className="mt-8">
            <article className="group grid overflow-hidden rounded-3xl border border-border bg-surface shadow-card transition-all duration-200 hover:shadow-card-hover lg:grid-cols-2">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-tile-sand lg:aspect-auto lg:min-h-[340px]"
              >
                <Image
                  src={featuredPost.imageUrl}
                  alt={featuredPost.imageAlt}
                  width={960}
                  height={600}
                  priority
                  sizes="(min-width: 1024px) 520px, 94vw"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-col justify-between p-6 lg:p-8">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                    <Icon name="star" filled className="size-3" />
                    <span>FEATURED STORY</span>
                  </span>

                  <p className="mt-3 text-[12.5px] font-medium text-muted">
                    {featuredPost.dateLabel} • {featuredPost.readTimeLabel}
                  </p>

                  <h2
                    id="featured-story-heading"
                    className="mt-2 font-display text-2xl font-bold leading-snug text-brand sm:text-[26px]"
                  >
                    <Link href={`/blog/${featuredPost.slug}`} className="hover:underline">
                      {featuredPost.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-[15px] leading-[1.65] text-body">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center gap-2.5">
                    <div className="relative size-9 shrink-0 overflow-hidden rounded-full border border-border bg-callout">
                      <Image
                        src={featuredPost.authorAvatarUrl}
                        alt={featuredPost.authorName}
                        width={36}
                        height={36}
                        className="size-full object-cover object-top"
                      />
                    </div>
                    <div className="text-[12.5px]">
                      <p className="font-semibold text-brand">By {featuredPost.authorName}</p>
                      <p className="text-[11.5px] text-muted">{featuredPost.authorRole}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[13.5px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
                  >
                    <span>Read Full Story</span>
                    <Icon name="arrow" className="size-4" />
                  </Link>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* Section C: Latest Culinary Articles Grid */}
        <section aria-labelledby="latest-articles-heading" className="mt-12 md:mt-16">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="latest-articles-heading"
              className="font-display text-2xl font-bold text-brand"
            >
              {isDefaultOverview ? "Latest Culinary Articles" : "Matching Culinary Articles"}
            </h2>
            {!isDefaultOverview && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="cursor-pointer text-[13px] font-semibold text-brand underline-offset-4 hover:underline"
              >
                Reset filters ({initialPosts.length} total stories)
              </button>
            )}
          </div>

          {visibleArticles.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
              <p className="font-display text-lg font-semibold text-brand">
                No culinary stories matched &ldquo;{searchQuery.trim()}&rdquo;
              </p>
              <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">
                Try searching for Dal Baati, Gatte, Ker Sangri, Kachori, or Ghevar.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
              >
                View All Articles
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {visibleArticles.map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative block aspect-[16/9] w-full overflow-hidden bg-tile-sand"
                  >
                    <Image
                      src={post.imageUrl}
                      alt={post.imageAlt}
                      width={800}
                      height={450}
                      sizes="(min-width: 1024px) 520px, (min-width: 768px) 46vw, 94vw"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-[12.5px] font-medium text-muted">
                        {post.categoryLabel} • {post.readTimeLabel}
                      </p>

                      <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold leading-snug text-brand">
                        <Link href={`/blog/${post.slug}`} className="hover:underline">
                          {post.title}
                        </Link>
                      </h3>

                      <p className="mt-2 line-clamp-2 text-[15px] leading-[1.65] text-body">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5 text-[12.5px]">
                      <time dateTime={post.dateLabel} className="font-medium text-muted">
                        {post.dateLabel}
                      </time>

                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand transition-colors hover:text-body"
                      >
                        <span>Read More</span>
                        <Icon name="arrow" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section D: Royal Newsletter Banner */}
        <BlogNewsletterBanner />
      </Container>
    </main>
  );
}
