import { blogPosts } from "@/data/blog-content";
import { careerOpenings } from "@/data/careers-content";
import { faqCategoryFilters, faqItems } from "@/data/faq-content";
import { defaultProfileData } from "@/data/profile-content";
import { storeOutlets } from "@/data/stores-content";
import { hashPassword } from "@/lib/backend/auth";
import type {
  DatabaseSchema,
  DbMenuItem,
  DbOrder,
  DbStore,
  DbUser,
  MenuCuisineTag,
} from "@/lib/backend/types";
import { menuCatalogItems, menuNavCategories } from "@/lib/menu/catalog";
import type { MenuCategoryId } from "@/lib/menu/types";

const CUISINE_BY_DISH_ID: Record<string, MenuCuisineTag> = {
  "rajasthani-thali": "Rajasthani",
  "dal-baati-churma": "Rajasthani",
  "shahi-paneer": "North Indian",
  "gatte-ki-sabzi": "Rajasthani",
  "ker-sangri": "Rajasthani",
  "pyaaz-ki-kachori": "Fast Food",
  "paneer-masala-kadhai": "North Indian",
  "tandoori-roti-basket": "North Indian",
  "missi-roti": "Rajasthani",
  "subz-handi-biryani": "North Indian",
  "paneer-tikka-platter": "North Indian",
  "gulab-jamun": "Desserts",
  "kesar-pista-lassi": "Desserts",
};

const CATEGORY_LABELS: Record<Exclude<MenuCategoryId, "all">, string> = Object.fromEntries(
  menuNavCategories.filter((c) => c.id !== "all").map((c) => [c.id, c.label]),
) as Record<Exclude<MenuCategoryId, "all">, string>;

function sectionsToMarkdown(sections: { heading: string; paragraphs: string[] }[]): string {
  return sections
    .map((sec) => `## ${sec.heading}\n\n${sec.paragraphs.join("\n\n")}`)
    .join("\n\n");
}

export function createSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();

  const users: DbUser[] = [
    {
      id: "usr-admin-1",
      name: "Vikram Rathore",
      email: "admin@jaipurrasoi.com",
      phone: "+91 98765 00001",
      passwordHash: hashPassword("JaipurAdmin@2026"),
      role: "admin",
      membershipTier: "Royal",
      royalPoints: 4800,
      walletBalance: 1500,
      addresses: [
        {
          id: "addr-admin-hq",
          label: "Jaipur Rasoi Flagship Desk",
          recipientName: "Vikram Rathore",
          street: "Plot 42, Sector 4, Near Apex Circle, Malviya Nagar",
          city: "Jaipur",
          pincode: "302017",
          phone: "+91 98765 43210",
          isDefault: true,
        },
      ],
      createdAt: "2026-01-10T06:00:00.000Z",
      updatedAt: now,
    },
    {
      id: "usr-staff-1",
      name: "Chef Rajeshwar Kitchen Desk",
      email: "kitchen@jaipurrasoi.com",
      phone: "+91 98765 00002",
      passwordHash: hashPassword("Kitchen@2026"),
      role: "staff",
      membershipTier: "Gold",
      royalPoints: 2400,
      walletBalance: 600,
      addresses: [
        {
          id: "addr-staff-vaishali",
          label: "Vaishali Nagar Kitchen",
          recipientName: "Kitchen Desk",
          street: "2nd Floor, Queens Road Corner, Vaishali Nagar",
          city: "Jaipur",
          pincode: "302021",
          isDefault: true,
        },
      ],
      createdAt: "2026-01-12T06:00:00.000Z",
      updatedAt: now,
    },
    {
      id: "usr-customer-rahul",
      name: defaultProfileData.customer.fullName,
      email: defaultProfileData.customer.email,
      phone: defaultProfileData.customer.phone,
      passwordHash: hashPassword("Rahul@2026"),
      role: "customer",
      membershipTier: "Silver",
      royalPoints: defaultProfileData.stats.royalPoints,
      walletBalance: defaultProfileData.stats.walletBalanceInr,
      addresses: defaultProfileData.initialAddresses.map((a) => ({
        id: a.id,
        label: a.label,
        recipientName: a.recipientName,
        street: a.addressLines.join(" "),
        city: "Jaipur",
        pincode: a.cityPin.replace(/[^0-9]/g, "") || "302017",
        phone: a.phone,
        isDefault: a.isPrimary,
      })),
      createdAt: "2026-02-01T08:00:00.000Z",
      updatedAt: now,
    },
  ];

  const menuItems: DbMenuItem[] = menuCatalogItems.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.name,
    description: item.description,
    categoryId: item.categoryId,
    categoryLabel: CATEGORY_LABELS[item.categoryId] ?? "Rajasthani Specials",
    cuisineTag: CUISINE_BY_DISH_ID[item.id] ?? "Rajasthani",
    priceINR: item.price,
    isPureVeg: true,
    isJainAvailable: !["pyaaz-ki-kachori", "subz-handi-biryani"].includes(item.id),
    isPopular: item.isFeatured || item.isChefSpecial,
    isChefSpecial: item.isChefSpecial,
    isAvailable: item.isAvailable,
    imageUrl: item.imageUrl,
    imageAlt: item.imageAlt,
    prepTimeMins: item.categoryId === "thali" ? 25 : item.categoryId === "beverages" ? 8 : 18,
    displayOrder: item.displayOrder,
    createdAt: "2026-01-15T08:00:00.000Z",
    updatedAt: now,
  }));

  const stores: DbStore[] = storeOutlets.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    shortTitle: s.shortTitle,
    address: s.address,
    pincode: s.pincode,
    phone: s.phone,
    openingHours: s.hours,
    statusBadge: s.statusBadge,
    isOpen: true,
    rating: Number.parseFloat(s.rating) || 4.8,
    reviewCountLabel: s.reviewCountLabel,
    distanceLabel: s.distanceLabel,
    amenities: [...s.amenities],
    filters: [...s.filters],
    mapPosition: { ...s.mapPosition },
    mapsUrl: s.mapsUrl,
    imageUrl: s.imageUrl,
    imageAlt: s.imageAlt,
    createdAt: "2026-01-15T08:00:00.000Z",
    updatedAt: now,
  }));

  const orders: DbOrder[] = [
    {
      id: "ord-84922",
      orderNumber: "JR-84922",
      userId: "usr-customer-rahul",
      storeId: "malviya-nagar",
      customerName: "Rahul Kumawat",
      customerPhone: "+91 98765 43210",
      fulfillmentType: "delivery",
      items: [
        {
          menuItemId: "dal-baati-churma",
          title: "Dal Baati Churma",
          priceINR: 269,
          qty: 1,
          imageUrl: "/images/dishes/dal-baati-churma.webp",
        },
        {
          menuItemId: "shahi-paneer",
          title: "Shahi Paneer",
          priceINR: 289,
          qty: 1,
          imageUrl: "/images/dishes/shahi-paneer.webp",
        },
        {
          menuItemId: "tandoori-roti-basket",
          title: "Butter Roti",
          priceINR: 189,
          qty: 1,
          imageUrl: "/images/menu/categories/breads.webp",
        },
      ],
      totalINR: 747,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      deliveryAddress: "Plot 42, Malviya Nagar, Sector 4, near Apex Circle, Jaipur - 302017",
      status: "Out for Delivery",
      riderDetails: {
        name: "Mukesh Singh",
        phone: "+91 98210 44120",
        etaMins: 14,
      },
      timeline: [
        {
          stage: "Order Confirmed",
          timestamp: "2026-12-17T07:45:00.000Z",
          note: "1:15 PM · Order received at Malviya Nagar Flagship Kitchen",
        },
        {
          stage: "Preparing in Kitchen",
          timestamp: "2026-12-17T08:00:00.000Z",
          note: "1:30 PM · Charcoal baatis & gravy freshly finished",
        },
        {
          stage: "Out for Delivery",
          timestamp: "2026-12-17T08:12:00.000Z",
          note: "On the way · Rider: Mukesh Singh (+91 98210 44120)",
        },
      ],
      createdAt: "2026-12-17T07:45:00.000Z",
      updatedAt: now,
    },
    {
      id: "ord-84935",
      orderNumber: "JR-84935",
      userId: "usr-customer-rahul",
      storeId: "vaishali-nagar",
      customerName: "Ananya Kapoor",
      customerPhone: "+91 98111 22334",
      fulfillmentType: "delivery",
      items: [
        {
          menuItemId: "rajasthani-thali",
          title: "Rajasthani Thali",
          priceINR: 349,
          qty: 2,
          imageUrl: "/images/menu/banners/rajasthani-thali-promo.webp",
        },
        {
          menuItemId: "kesar-pista-lassi",
          title: "Chilled Kesar Lassi",
          priceINR: 99,
          qty: 2,
          imageUrl: "/images/menu/categories/beverages.webp",
        },
      ],
      totalINR: 896,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      deliveryAddress: "14 Queens Road, Vaishali Nagar, Jaipur - 302021",
      status: "Preparing in Kitchen",
      riderDetails: null,
      timeline: [
        {
          stage: "Order Confirmed",
          timestamp: "2026-12-17T08:10:00.000Z",
          note: "Confirmed for Vaishali Nagar Kitchen dispatch",
        },
        {
          stage: "Preparing in Kitchen",
          timestamp: "2026-12-17T08:16:00.000Z",
          note: "Royal Thalis plating in kitchen",
        },
      ],
      createdAt: "2026-12-17T08:10:00.000Z",
      updatedAt: now,
    },
    ...defaultProfileData.pastOrders.map((past, idx): DbOrder => ({
      id: past.id,
      orderNumber: past.orderNumber.replace(/^#/, ""),
      userId: "usr-customer-rahul",
      storeId: idx % 2 === 0 ? "malviya-nagar" : "vaishali-nagar",
      customerName: "Rahul Kumawat",
      customerPhone: "+91 98765 43210",
      fulfillmentType: "delivery",
      items: past.items.map((it) => ({
        menuItemId: it.catalogId,
        title: it.name,
        priceINR: it.unitPrice,
        qty: it.quantity,
        imageUrl: it.imageUrl,
      })),
      totalINR: past.totalAmount,
      paymentMethod: past.paymentMethod.includes("Cash") ? "COD" : "UPI",
      paymentStatus: "Paid",
      deliveryAddress: past.deliveryAddress,
      status: (past.status as string) === "Cancelled" ? "Cancelled" : "Delivered",
      riderDetails: { name: "Mukesh Singh", phone: "+91 98210 44120", etaMins: 0 },
      timeline: [
        {
          stage: "Order Confirmed",
          timestamp: "2026-12-12T14:40:00.000Z",
          note: past.dateLabel,
        },
        {
          stage: "Delivered",
          timestamp: "2026-12-12T15:10:00.000Z",
          note: "Delivered hot at doorstep",
        },
      ],
      createdAt: "2026-12-12T14:40:00.000Z",
      updatedAt: "2026-12-12T15:10:00.000Z",
    })),
  ];

  const bookings = [
    {
      id: "bkg-2101",
      bookingRef: "#JR-RES-2101",
      type: "Table" as const,
      storeId: "malviya-nagar",
      storeName: "Jaipur Rasoi — Malviya Nagar",
      guestName: "Siddharth Mehta",
      phone: "+91 98290 55412",
      email: "siddharth@example.com",
      date: "2026-12-18",
      timeSlot: "Dinner · 7:30 PM",
      guestsCount: 6,
      eventType: "Family Anniversary Dinner",
      notes: "Pure Veg Jain thalis requested for 2 elders.",
      status: "Pending" as const,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "bkg-2102",
      bookingRef: "#JR-RES-2102",
      type: "Banquet" as const,
      storeId: "vaishali-nagar",
      storeName: "Jaipur Rasoi — Vaishali Nagar",
      guestName: "Meera Shekhawat",
      phone: "+91 99280 77411",
      email: "meera.s@example.com",
      date: "2026-12-22",
      timeSlot: "Dinner · 8:30 PM",
      guestsCount: 45,
      eventType: "Engagement Rooftop Feast",
      notes: "Includes live Dal Baati and Ghevar counter.",
      status: "Confirmed" as const,
      createdAt: "2026-12-16T11:30:00.000Z",
      updatedAt: now,
    },
  ];

  const posts = blogPosts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    contentMarkdown: `${p.introParagraph}\n\n${sectionsToMarkdown(p.sections)}`,
    sections: p.sections,
    coverImage: p.imageUrl,
    detailHeroImageUrl: p.detailHeroImageUrl,
    imageAlt: p.imageAlt,
    categoryId: p.categoryId,
    categoryLabel: p.categoryLabel,
    tags: p.tags,
    detailEyebrow: p.detailEyebrow,
    breadcrumbShort: p.breadcrumbShort,
    authorName: p.authorName,
    authorRole: p.authorRole,
    authorBio: p.authorBio,
    authorAvatarUrl: p.authorAvatarUrl,
    readTimeMins: Number.parseInt(p.readTimeLabel, 10) || 5,
    rating: p.rating,
    commentCount: p.commentCount,
    isFeatured: p.isFeatured,
    publishedAt: p.dateLabel,
    linkedDishId: p.pairedMenuItemId,
    linkedDishTitle: p.pairedDishTitle,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: now,
  }));

  const comments = [
    {
      id: "cmt-101",
      postId: "dal-baati-churma-history",
      postSlug: "dal-baati-churma-history",
      userId: "usr-customer-rahul",
      authorName: "Neha Sharma",
      body: "Learned why slow ember roasting gives Malviya Nagar's baatis that unmistakable crunch.",
      createdAt: "2026-12-15T12:15:00.000Z",
    },
  ];

  const jobs = careerOpenings.map((j) => ({
    id: j.id,
    title: j.title,
    department: j.department,
    departmentLabel: j.departmentLabel,
    employmentType: j.employmentType,
    location: j.location,
    isCityWide: j.isCityWide,
    experience: j.experience,
    description: j.summary,
    isOpen: true,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: now,
  }));

  const applications = [
    {
      id: "app-401",
      applicationRef: "#JR-APP-401",
      jobId: "sous-chef-rajasthani",
      jobTitle: "Sous Chef — Traditional Rajasthani Cuisine",
      preferredDepartment: "Kitchen & Culinary",
      applicantName: "Devendra Singh",
      email: "devendra.chef@example.com",
      phone: "+91 98295 11022",
      experienceSummary: "5 yrs at Chokhi Dhani & Rambagh catering kitchens",
      resumeUrl: undefined,
      resumeFileName: "Devendra_Singh_CV.pdf",
      message: "Specializing in traditional bhatti dal baati and slow Marwari curries.",
      status: "New" as const,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const categoryLabels = Object.fromEntries(
    faqCategoryFilters.filter((c) => c.id !== "all").map((c) => [c.id, c.label]),
  );

  const faqs = faqItems.map((f, index) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category,
    categoryLabel: categoryLabels[f.category] ?? "Orders & Delivery",
    keywords: [...f.keywords],
    orderIndex: index + 1,
    isActive: true,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: now,
  }));

  const subscribers = [
    {
      id: "sub-1",
      email: "foodie.jaipur@example.com",
      subscribedAt: "2026-12-10T10:30:00.000Z",
    },
  ];

  const notifications = [
    {
      id: "ntf-1",
      channel: "order" as const,
      recipient: "+91 98765 43210",
      subject: "Order #JR-84922 Out for Delivery",
      message: "Rider Mukesh Singh picked up your order from Malviya Nagar Kitchen.",
      createdAt: now,
    },
    {
      id: "ntf-2",
      channel: "booking" as const,
      recipient: "+91 98290 55412",
      subject: "New Table Request #JR-RES-2101",
      message: "Siddharth Mehta requested a table for 6 guests at Malviya Nagar.",
      createdAt: now,
    },
  ];

  return {
    users,
    menuItems,
    orders,
    stores,
    bookings,
    posts,
    comments,
    jobs,
    applications,
    faqs,
    subscribers,
    notifications,
  };
}
