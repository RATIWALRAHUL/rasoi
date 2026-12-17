import type { Metadata } from "next";
import { BlogListingClient } from "@/components/blog/BlogListingClient";
import { getLiveBlogPosts } from "@/lib/backend/queries";

export const metadata: Metadata = {
  title: "Blog & Royal Culinary Stories | Jaipur Rasoi",
  description:
    "Stories, traditional Rajasthani recipes, chef spice secrets, and Jaipur food culture from the kitchens of Jaipur Rasoi.",
};

export default async function BlogPage() {
  const posts = await getLiveBlogPosts();
  return <BlogListingClient initialPosts={posts} />;
}
