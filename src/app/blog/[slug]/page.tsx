import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlogDetailClient } from "@/components/blog/BlogDetailClient";
import { Container } from "@/components/ui/Container";
import { blogPosts } from "@/data/blog-content";
import {
  getLiveBlogPostBySlug,
  getLiveBlogPosts,
} from "@/lib/backend/queries";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getLiveBlogPostBySlug(slug);
  if (!post) {
    return { title: "Culinary Story | Jaipur Rasoi" };
  }
  return {
    title: `${post.title} | Jaipur Rasoi Blog`,
    description: post.excerpt,
  };
}

async function BlogPostContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const [{ post, comments }, allPosts] = await Promise.all([
    getLiveBlogPostBySlug(slug),
    getLiveBlogPosts(),
  ]);
  if (!post) {
    notFound();
  }
  return (
    <BlogDetailClient
      post={post}
      initialComments={comments}
      allPosts={allPosts}
    />
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="py-12">
          <Container>
            <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface p-6 shadow-card" />
          </Container>
        </main>
      }
    >
      <BlogPostContent paramsPromise={params} />
    </Suspense>
  );
}
