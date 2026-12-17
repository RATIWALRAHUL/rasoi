export type ProfileTabId =
  | "profile"
  | "orders"
  | "tracking"
  | "addresses"
  | "wallet"
  | "reviews";

export type SavedAddress = {
  id: string;
  label: string;
  isPrimary: boolean;
  recipientName: string;
  addressLines: string[];
  cityPin: string;
  phone?: string;
};

export type OrderItemSummary = {
  catalogId: string;
  name: string;
  quantity: number;
  imageUrl: string;
  unitPrice: number;
};

export type PastOrder = {
  id: string;
  orderNumber: string;
  dateLabel: string;
  totalAmount: number;
  status: "Delivered" | "Cancelled";
  canReview: boolean;
  paymentMethod: string;
  deliveryAddress: string;
  items: OrderItemSummary[];
};

export type TimelineStage = {
  id: string;
  title: string;
  subtitle: string;
  state: "completed" | "active" | "upcoming";
};

export type WalletEntry = {
  id: string;
  title: string;
  date: string;
  amount: number;
  kind: "credit" | "debit";
};

export type CustomerReview = {
  id: string;
  orderNumber: string;
  dishSummary: string;
  rating: number;
  comment: string;
  date: string;
};

/**
 * Sample customer dashboard data modeling the Jaipur Rasoi loyalty & order UI preview.
 * Connect to authenticated backend order, address, and wallet tables for production use.
 */
export const defaultProfileData = {
  customer: {
    fullName: "Rahul Kumawat",
    tierBadge: "Silver Member",
    tierSubtitle: "Royal Foodie Silver Member",
    email: "rahul.kumawat@email.com",
    phone: "+91 98765 43210",
    avatarUrl: "/images/avatars/rahul-gold.webp",
  },
  stats: {
    totalOrders: 14,
    royalPoints: 1250,
    walletBalanceInr: 320,
  },
  activeOrder: {
    orderNumber: "#JR-84922",
    statusPill: "In Transit • 12-15 mins away",
    destinationLabel: "Malviya Nagar",
    riderInfo: "Mukesh Singh (+91 98210 xxxxx)",
    items: [
      {
        name: "1x Dal Baati Churma",
        imageUrl: "/images/dishes/dal-baati-churma.webp",
      },
      {
        name: "1x Shahi Paneer",
        imageUrl: "/images/dishes/shahi-paneer.webp",
      },
      {
        name: "2x Butter Roti",
        imageUrl: "/images/menu/categories/breads.webp",
      },
    ],
    timeline: [
      {
        id: "confirmed",
        title: "Order Confirmed",
        subtitle: "1:15 PM",
        state: "completed",
      },
      {
        id: "preparing",
        title: "Preparing in Kitchen",
        subtitle: "1:30 PM",
        state: "completed",
      },
      {
        id: "delivery",
        title: "Out for Delivery",
        subtitle: "On the way • Rider: Mukesh Singh (+91 98210 xxxxx)",
        state: "active",
      },
      {
        id: "delivered",
        title: "Delivered",
        subtitle: "Estimated 2:00 PM",
        state: "upcoming",
      },
    ] satisfies TimelineStage[],
  },
  initialAddresses: [
    {
      id: "addr-home",
      label: "Home (Primary)",
      isPrimary: true,
      recipientName: "Rahul Kumawat",
      addressLines: ["Plot 42, Malviya Nagar,", "Sector 4, near Apex Circle,"],
      cityPin: "Jaipur - 302017",
      phone: "+91 98765 43210",
    },
    {
      id: "addr-office",
      label: "Office",
      isPrimary: false,
      recipientName: "Rahul Kumawat",
      addressLines: ["3rd Floor, Corporate Tower,", "C-Scheme,"],
      cityPin: "Jaipur - 302001",
    },
  ] satisfies SavedAddress[],
  pastOrders: [
    {
      id: "ord-79210",
      orderNumber: "#JR-79210",
      dateLabel: "12 Dec 2026, 08:30 PM",
      totalAmount: 680,
      status: "Delivered",
      canReview: true,
      paymentMethod: "UPI · Jaipur Rasoi Pay",
      deliveryAddress: "Plot 42, Malviya Nagar, Sector 4, Jaipur - 302017",
      items: [
        {
          catalogId: "rajasthani-thali",
          name: "Rajasthani Thali (1)",
          quantity: 1,
          imageUrl: "/images/menu/banners/rajasthani-thali-promo.webp",
          unitPrice: 349,
        },
        {
          catalogId: "gatte-ki-sabzi",
          name: "Gatte ki Sabzi (1)",
          quantity: 1,
          imageUrl: "/images/menu/chef-special/gatte-ki-sabzi.webp",
          unitPrice: 229,
        },
        {
          catalogId: "pyaaz-ki-kachori",
          name: "Pyaz ki Kachori (2)",
          quantity: 2,
          imageUrl: "/images/menu/chef-special/pyaaz-ki-kachori.webp",
          unitPrice: 51,
        },
      ],
    },
    {
      id: "ord-75481",
      orderNumber: "#JR-75481",
      dateLabel: "28 Nov 2026, 01:15 PM",
      totalAmount: 420,
      status: "Delivered",
      canReview: false,
      paymentMethod: "Cash on Delivery",
      deliveryAddress: "3rd Floor, Corporate Tower, C-Scheme, Jaipur - 302001",
      items: [
        {
          catalogId: "dal-baati-churma",
          name: "Dal Baati Churma (1)",
          quantity: 1,
          imageUrl: "/images/dishes/dal-baati-churma.webp",
          unitPrice: 269,
        },
        {
          catalogId: "ker-sangri",
          name: "Ker Sangri (1)",
          quantity: 1,
          imageUrl: "/images/menu/chef-special/ker-sangri.webp",
          unitPrice: 151,
        },
      ],
    },
    {
      id: "ord-72109",
      orderNumber: "#JR-72109",
      dateLabel: "14 Nov 2026, 09:10 PM",
      totalAmount: 510,
      status: "Delivered",
      canReview: false,
      paymentMethod: "UPI · PhonePe",
      deliveryAddress: "Plot 42, Malviya Nagar, Sector 4, Jaipur - 302017",
      items: [
        {
          catalogId: "shahi-paneer",
          name: "Shahi Paneer (1)",
          quantity: 1,
          imageUrl: "/images/dishes/shahi-paneer.webp",
          unitPrice: 240,
        },
        {
          catalogId: "tandoori-roti-basket",
          name: "Missi Roti (4)",
          quantity: 1,
          imageUrl: "/images/categories/breads.webp",
          unitPrice: 110,
        },
        {
          catalogId: "rajasthani-thali",
          name: "Thali (1)",
          quantity: 1,
          imageUrl: "/images/menu/categories/thali.webp",
          unitPrice: 160,
        },
      ],
    },
  ] satisfies PastOrder[],
  walletHistory: [
    {
      id: "w-1",
      title: "Royal Points Cashback · Order #JR-79210",
      date: "12 Dec 2026",
      amount: 120,
      kind: "credit",
    },
    {
      id: "w-2",
      title: "Applied to Order #JR-75481",
      date: "28 Nov 2026",
      amount: 80,
      kind: "debit",
    },
    {
      id: "w-3",
      title: "Silver Tier Welcome Credit",
      date: "02 Nov 2026",
      amount: 280,
      kind: "credit",
    },
  ] satisfies WalletEntry[],
  initialReviews: [
    {
      id: "rev-1",
      orderNumber: "#JR-75481",
      dishSummary: "Dal Baati Churma & Ker Sangri",
      rating: 5,
      comment: "Crisp baatis with rich ghee aroma and authentic Marwari panchmel dal.",
      date: "28 Nov 2026",
    },
  ] satisfies CustomerReview[],
};
