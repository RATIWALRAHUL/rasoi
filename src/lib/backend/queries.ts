import { cacheLife, cacheTag } from "next/cache";
import type { BlogPost } from "@/data/blog-content";
import type { CareerOpening } from "@/data/careers-content";
import type { FaqItem } from "@/data/faq-content";
import type { StoreOutlet } from "@/data/stores-content";
import {
  mapDbFaqToFaqItem,
  mapDbJobToCareerOpening,
  mapDbPostToBlogPost,
  mapDbStoreToOutlet,
  readDatabase,
} from "@/lib/backend/store";
import type { DbComment } from "@/lib/backend/types";

export async function getLiveStores(): Promise<StoreOutlet[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("stores");
  const db = await readDatabase();
  return db.stores.map(mapDbStoreToOutlet);
}

export async function getLiveBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const db = await readDatabase();
  return db.posts.map(mapDbPostToBlogPost);
}

export async function getLiveBlogPostBySlug(slug: string): Promise<{
  post: BlogPost | null;
  comments: DbComment[];
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const db = await readDatabase();
  const dbPost = db.posts.find((p) => p.slug === slug || p.id === slug);
  if (!dbPost) {
    return { post: null, comments: [] };
  }
  const comments = db.comments
    .filter((c) => c.postSlug === dbPost.slug || c.postId === dbPost.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    post: mapDbPostToBlogPost(dbPost),
    comments,
  };
}

export async function getLiveCareerOpenings(): Promise<CareerOpening[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  const db = await readDatabase();
  return db.jobs.filter((j) => j.isOpen).map(mapDbJobToCareerOpening);
}

export async function getLiveFaqs(): Promise<FaqItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("faqs");
  const db = await readDatabase();
  return db.faqs
    .filter((f) => f.isActive)
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map(mapDbFaqToFaqItem);
}
