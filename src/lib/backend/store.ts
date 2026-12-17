import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { BlogPost } from "@/data/blog-content";
import type { CareerOpening } from "@/data/careers-content";
import type { FaqItem } from "@/data/faq-content";
import type { PastOrder } from "@/data/profile-content";
import type { StoreOutlet } from "@/data/stores-content";
import { createSeedDatabase } from "@/lib/backend/seed";
import type {
  DatabaseSchema,
  DbBlogPost,
  DbFaq,
  DbJob,
  DbMenuItem,
  DbOrder,
  DbStore,
} from "@/lib/backend/types";
import type { MenuItem } from "@/lib/menu/types";

function resolveDbFilePath(): string {
  const configured = process.env.JAIPUR_DB_PATH?.trim();
  if (!configured) {
    return path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "db.json");
  }
  return path.isAbsolute(configured) ? configured : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

let writeQueue: Promise<void> = Promise.resolve();

function writeDatabaseSync(filePath: string, data: DatabaseSchema) {
  const dir = path.dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  renameSync(tmpPath, filePath);
}

function ensureDatabaseSync(): DatabaseSchema {
  const filePath = resolveDbFilePath();
  if (existsSync(filePath)) {
    try {
      const raw = readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      if (parsed && Array.isArray(parsed.menuItems) && Array.isArray(parsed.users)) {
        const defaults = createSeedDatabase();
        return {
          users: parsed.users ?? defaults.users,
          menuItems: parsed.menuItems ?? defaults.menuItems,
          orders: parsed.orders ?? defaults.orders,
          stores: parsed.stores ?? defaults.stores,
          bookings: parsed.bookings ?? defaults.bookings,
          posts: parsed.posts ?? defaults.posts,
          comments: parsed.comments ?? defaults.comments,
          jobs: parsed.jobs ?? defaults.jobs,
          applications: parsed.applications ?? defaults.applications,
          faqs: parsed.faqs ?? defaults.faqs,
          subscribers: parsed.subscribers ?? defaults.subscribers,
          notifications: parsed.notifications ?? defaults.notifications,
        };
      }
    } catch {
      // Fallback to fresh seed if JSON got corrupted
    }
  }

  const seeded = createSeedDatabase();
  try {
    writeDatabaseSync(filePath, seeded);
  } catch {
    // Allow read-only build environments to operate in memory without throwing
  }
  return seeded;
}

export async function readDatabase(): Promise<DatabaseSchema> {
  return ensureDatabaseSync();
}

export async function mutateDatabase<T>(
  mutator: (draft: DatabaseSchema) => Promise<T> | T,
): Promise<T> {
  const filePath = resolveDbFilePath();
  let result!: T;

  const task = writeQueue.then(async () => {
    const db = ensureDatabaseSync();
    result = await mutator(db);
    writeDatabaseSync(filePath, db);
  });

  writeQueue = task.catch(() => undefined);
  await task;
  return result;
}

/* ---------- Adapter Mappers between DB Entities & Storefront Contracts ---------- */

export function mapDbMenuItemToFrontend(item: DbMenuItem): MenuItem {
  return {
    id: item.id,
    slug: item.slug,
    name: item.title,
    description: item.description,
    categoryId: item.categoryId,
    imageUrl: item.imageUrl,
    imageAlt: item.imageAlt,
    price: item.priceINR,
    currency: "INR",
    isAvailable: item.isAvailable,
    isFeatured: item.isPopular,
    isChefSpecial: item.isChefSpecial,
    displayOrder: item.displayOrder,
  };
}

export function mapDbStoreToOutlet(s: DbStore): StoreOutlet {
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    shortTitle: s.shortTitle,
    imageUrl: s.imageUrl,
    imageAlt: s.imageAlt,
    statusBadge: s.isOpen ? s.statusBadge : "Temporarily Closed · Opens 11:00 AM",
    rating: s.rating.toFixed(1),
    reviewCountLabel: s.reviewCountLabel,
    address: s.address,
    pincode: s.pincode,
    phone: s.phone,
    hours: s.openingHours,
    distanceLabel: s.distanceLabel,
    amenities: s.amenities,
    filters: s.filters,
    mapPosition: s.mapPosition,
    mapsUrl: s.mapsUrl,
    searchKeywords: [
      s.name.toLowerCase(),
      s.address.toLowerCase(),
      s.pincode,
      ...s.amenities.map((a) => a.toLowerCase()),
    ],
  };
}

export function mapDbOrderToPastOrder(order: DbOrder): PastOrder {
  const dt = new Date(order.createdAt);
  const datePart = Number.isNaN(dt.getTime())
    ? order.createdAt
    : dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const timePart = Number.isNaN(dt.getTime())
    ? ""
    : dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  return {
    id: order.id,
    orderNumber: order.orderNumber.startsWith("#") ? order.orderNumber : `#${order.orderNumber}`,
    dateLabel: timePart ? `${datePart}, ${timePart}` : datePart,
    totalAmount: order.totalINR,
    status: order.status === "Cancelled" ? "Cancelled" : "Delivered",
    canReview: order.status === "Delivered",
    paymentMethod:
      order.paymentMethod === "COD"
        ? "Pay on Delivery (Cash / UPI)"
        : `${order.paymentMethod} · ${order.paymentStatus}`,
    deliveryAddress: order.deliveryAddress,
    items: order.items.map((it) => ({
      catalogId: it.menuItemId,
      name: it.title.includes(`(${it.qty})`) ? it.title : `${it.title} (${it.qty})`,
      quantity: it.qty,
      imageUrl: it.imageUrl,
      unitPrice: it.priceINR,
    })),
  };
}

export function mapDbPostToBlogPost(post: DbBlogPost): BlogPost {
  const fallbackSections =
    post.sections && post.sections.length > 0
      ? post.sections
      : post.contentMarkdown
          .split(/\n##\s+/)
          .filter(Boolean)
          .map((block, idx) => {
            const [headingLine, ...bodyLines] = block.split("\n");
            return {
              id: `section-${idx + 1}`,
              heading: headingLine.replace(/^#+\s*/, "").trim() || `Culinary Notes ${idx + 1}`,
              paragraphs: bodyLines
                .join("\n")
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean),
            };
          });

  return {
    id: post.id,
    slug: post.slug,
    isFeatured: post.isFeatured,
    categoryId: post.categoryId,
    tags: post.tags.length ? post.tags : [post.categoryId],
    categoryLabel: post.categoryLabel,
    detailEyebrow: post.detailEyebrow || "ROYAL CULINARY HERITAGE",
    breadcrumbShort: post.breadcrumbShort || post.title.slice(0, 28),
    title: post.title,
    excerpt: post.excerpt,
    dateLabel: post.publishedAt,
    publishedDetailLabel: `Published on ${post.publishedAt}`,
    readTimeLabel: `${post.readTimeMins} min read`,
    rating: post.rating || "4.9",
    commentCount: post.commentCount,
    imageUrl: post.coverImage,
    detailHeroImageUrl: post.detailHeroImageUrl ?? post.coverImage,
    imageAlt: post.imageAlt || post.title,
    authorName: post.authorName,
    authorRole: post.authorRole,
    authorBio: post.authorBio,
    authorAvatarUrl: post.authorAvatarUrl || "/images/restaurant/chef.webp",
    introParagraph: post.excerpt,
    sections: fallbackSections,
    pullQuote: {
      text: `“Authentic Rajasthani flavours take patience, roasted spices, and pure ingredients.”`,
      attribution: post.authorName,
    },
    trinityTitle: "Featured Jaipur Kitchen Flavours",
    trinityItems: [
      { label: "Slow-cooked traditional gravies", imageUrl: "/images/menu/categories/main-course.webp" },
      { label: "Wood-fired clay tandoor breads", imageUrl: "/images/menu/categories/breads.webp" },
      { label: "Handcrafted Marwari desserts", imageUrl: "/images/menu/categories/desserts.webp" },
    ],
    pairedMenuItemId: post.linkedDishId || "rajasthani-thali",
    pairedDishTitle: post.linkedDishTitle || "Rajasthani Thali",
  };
}

export function mapDbJobToCareerOpening(job: DbJob): CareerOpening {
  return {
    id: job.id,
    title: job.title,
    department: job.department,
    departmentLabel: job.departmentLabel,
    employmentType: job.employmentType,
    location: job.location,
    isCityWide: job.isCityWide,
    experience: job.experience,
    summary: job.description,
  };
}

export function mapDbFaqToFaqItem(faq: DbFaq): FaqItem {
  return {
    id: faq.id,
    category: faq.category,
    question: faq.question,
    answer: faq.answer,
    keywords: faq.keywords,
  };
}
