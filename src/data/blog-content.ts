export type BlogCategoryId =
  | "all"
  | "authentic-recipes"
  | "rajasthani-culture"
  | "chefs-secrets"
  | "spice-guide"
  | "food-stories";

export type BlogCategoryFilter = {
  id: BlogCategoryId;
  label: string;
};

export type BlogArticleSection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type BlogHighlightTrinityItem = {
  label: string;
  imageUrl: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  isFeatured: boolean;
  categoryId: Exclude<BlogCategoryId, "all">;
  tags: Exclude<BlogCategoryId, "all">[];
  categoryLabel: string;
  detailEyebrow: string;
  breadcrumbShort: string;
  title: string;
  excerpt: string;
  dateLabel: string;
  publishedDetailLabel: string;
  readTimeLabel: string;
  rating: string;
  commentCount: number;
  imageUrl: string;
  detailHeroImageUrl?: string;
  imageAlt: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  authorAvatarUrl: string;
  introParagraph: string;
  sections: BlogArticleSection[];
  pullQuote: {
    text: string;
    attribution: string;
  };
  trinityTitle: string;
  trinityItems: BlogHighlightTrinityItem[];
  pairedMenuItemId: string;
  pairedDishTitle: string;
};

export const blogAuthorDefault = {
  name: "Chef Rajeshwar Rathore",
  role: "Executive Chef",
  bio: "30+ years of preserving Rajasthani royal culinary traditions.",
  avatarUrl: "/images/restaurant/chef.webp",
};

export const blogPosts: BlogPost[] = [
  {
    id: "dal-baati-churma-history",
    slug: "dal-baati-churma-history",
    isFeatured: true,
    categoryId: "rajasthani-culture",
    tags: ["rajasthani-culture", "authentic-recipes", "food-stories"],
    categoryLabel: "Rajasthani Culture",
    detailEyebrow: "ROYAL CULINARY HERITAGE",
    breadcrumbShort: "Dal Baati Churma History",
    title: "The Royal History of Dal Baati Churma: From Mewar Kitchens to Jaipur Plates",
    excerpt:
      "Discover how Rajasthan's most iconic meal evolved from survival rations of battlefield warriors into a royal delicacy served at royal banquets.",
    dateLabel: "14 Dec 2026",
    publishedDetailLabel: "Published on Dec 14, 2026",
    readTimeLabel: "6 min read",
    rating: "4.9",
    commentCount: 182,
    imageUrl: "/images/blog/dal-baati-featured.webp",
    detailHeroImageUrl: "/images/blog/dal-baati-ghee-pour.webp",
    imageAlt:
      "Overhead view of a royal brass Dal Baati Churma thali with golden baatis, panchmel dal, churma, and traditional chutneys",
    authorName: blogAuthorDefault.name,
    authorRole: blogAuthorDefault.role,
    authorBio: blogAuthorDefault.bio,
    authorAvatarUrl: blogAuthorDefault.avatarUrl,
    introParagraph:
      "In the arid sands of Rajasthan, food was born out of resilience. Centuries before Dal Baati Churma graced the royal banquets of Jaipur, it began as a nourishing hearth preparation crafted for long journeys across 14th-century Mewar.",
    sections: [
      {
        id: "battlefield-origins",
        heading: "1. The Battlefield Origins in 14th-Century Mewar",
        paragraphs: [
          "Before marching at dawn, Rajput cooks would knead coarse whole wheat with a pinch of rock salt and bury walnut-sized dough spheres beneath sunlit desert sand. Glowing cow-dung embers slowly sealed the outer crust while keeping the crumb tender, preserving fresh wheat breads for days without spoiling.",
          "Upon returning to camp, soldiers cracked the warm baatis open by hand and drizzled generous spoonfuls of melted buffalo ghee over the steamy core, pairing them with wild desert beans or whatever lentil stew bubbled over the fire.",
        ],
      },
      {
        id: "mewar-jaipur-evolution",
        heading: "2. The Mewar-Jaipur Royal Evolution",
        paragraphs: [
          "As alliances between Mewar and Amber's royal houses strengthened over generations, humble camp rations entered ornate palace khansamas. Court chefs refined five-lentil panchmel dal—uniting toor, chana, moong, masoor, and urad dals with roasted jeera, hing, and clarified butter.",
          "Legend remembers how sweetened churma emerged by a happy culinary accident when a palace cook crushed leftover toasted baatis and folded them with unrefined sugarcane jaggery, crushed green cardamom, and toasted almonds.",
        ],
      },
      {
        id: "secret-panchmel-dal",
        heading: "3. Secret of Authentic Panchmel Dal",
        paragraphs: [
          "Each lentil contributes a distinct body to the final bowl: urad brings silky thickness, chana keeps bite and earthiness, and yellow moong balances spice with clean nuttiness. Finishing the simmered pot with freshly crushed dry red Mathania chillies and desi ghee unlocks its unmistakable aroma.",
        ],
      },
      {
        id: "enjoying-it-today",
        heading: "4. Enjoying the Heritage Plate Today",
        paragraphs: [
          "At Jaipur Rasoi, we still bake thick coarse wheat baatis slow in earthen clay tandoors and ladle pure warm ghee just moments before serving. Break a baati gently with your fingers, soak it generously in spiced panchmel dal, and follow every savoury bite with fragrant almond churma.",
        ],
      },
    ],
    pullQuote: {
      text: "“Dal Baati Churma isn't just food; it is Rajasthan's soul baked in earthen fire and drenched in pure ghee.”",
      attribution: "Chef Rajeshwar Rathore",
    },
    trinityTitle: "The Holy Trinity of Jaipur Rasoi's Baati",
    trinityItems: [
      {
        label: "Slow-cooked panchmel dal",
        imageUrl: "/images/dishes/dal-baati-churma.webp",
      },
      {
        label: "Wood-fired clay tandoor baatis",
        imageUrl: "/images/hero/dal-baati-churma-hero.webp",
      },
      {
        label: "Handmade jaggery churma",
        imageUrl: "/images/menu/categories/dal-baati-churma.webp",
      },
    ],
    pairedMenuItemId: "rajasthani-thali",
    pairedDishTitle: "Jaipur Rasoi Special Thali",
  },
  {
    id: "gatte-ki-sabzi-spices",
    slug: "gatte-ki-sabzi-spices",
    isFeatured: false,
    categoryId: "chefs-secrets",
    tags: ["chefs-secrets", "spice-guide"],
    categoryLabel: "Chef's Secrets",
    detailEyebrow: "CHEF'S SECRETS • SPICE GUIDE",
    breadcrumbShort: "5 Spices Behind Gatte",
    title: "5 Secret Spices Behind Authentic Rajasthani Gatte ki Sabzi",
    excerpt:
      "Learn the exact blend of roasted coriander, hing, and kasuri methi that gives our signature dish its rich royal aroma.",
    dateLabel: "10 Dec 2026",
    publishedDetailLabel: "Published on Dec 10, 2026",
    readTimeLabel: "4 min read",
    rating: "4.9",
    commentCount: 94,
    imageUrl: "/images/blog/gatte-sabzi-story.webp",
    imageAlt:
      "Hammered brass kadhai filled with spiced golden Rajasthani Gatte ki Sabzi garnished with cilantro alongside whole spice bowls",
    authorName: blogAuthorDefault.name,
    authorRole: blogAuthorDefault.role,
    authorBio: blogAuthorDefault.bio,
    authorAvatarUrl: blogAuthorDefault.avatarUrl,
    introParagraph:
      "Gatte ki Sabzi proves how Marwari kitchens created velvety luxury using pantry staples when fresh greens were scarce across the Thar desert. Getting melt-in-mouth besan medallions alongside a bright, split-free yogurt curry rests on five essential spice techniques.",
    sections: [
      {
        id: "crushed-coriander",
        heading: "1. Mortar-Crushed Whole Coriander & Ajwain",
        paragraphs: [
          "Never use stale pre-ground coriander powder inside gram-flour dough. Lightly warm whole dhaniya seeds with ajwain and crush them coarse in an iron mortar so bright citrus oils infuse every slice of steamed gatta.",
        ],
      },
      {
        id: "hing-and-curd",
        heading: "2. Compounded Hing & Whisked Dahi Balance",
        paragraphs: [
          "A pinch of potent hing bloomed in warm mustard-ghee oil bridges the earthy chickpea flavour, while whisked full-cream yogurt simmered gently at low flame keeps the gravy glossy instead of splitting.",
        ],
      },
      {
        id: "mathania-kasuri",
        heading: "3. Sun-Dried Mathania Chilli & Kasuri Methi",
        paragraphs: [
          "Crimson Jodhpur chilli lends luminous ruby-orange warmth without scorching the palate, rounded out right at service with toasted kasuri methi crushed between both palms.",
        ],
      },
    ],
    pullQuote: {
      text: "“Warmth in Gatte ki Sabzi never comes from fierce heat alone—it comes from layering roasted whole seeds with calm whisked yogurt.”",
      attribution: "Chef Rajeshwar Rathore",
    },
    trinityTitle: "Key Pillars of Gatte ki Sabzi",
    trinityItems: [
      { label: "Coarse roasted dhaniya & ajwain", imageUrl: "/images/dishes/gatte-ki-sabzi.webp" },
      { label: "Velvety yogurt-turmeric gravy", imageUrl: "/images/menu/chef-special/gatte-ki-sabzi.webp" },
      { label: "Mathania chilli ghee tadka", imageUrl: "/images/menu/categories/main-course.webp" },
    ],
    pairedMenuItemId: "gatte-ki-sabzi",
    pairedDishTitle: "Gatte ki Sabzi",
  },
  {
    id: "ker-sangri-story",
    slug: "ker-sangri-story",
    isFeatured: false,
    categoryId: "rajasthani-culture",
    tags: ["rajasthani-culture", "spice-guide"],
    categoryLabel: "Rajasthani Culture",
    detailEyebrow: "RAJASTHANI CULTURE",
    breadcrumbShort: "Desert Treasure Ker Sangri",
    title: "Ker Sangri: How Desert Ingredients Created a Royal Delicacy",
    excerpt:
      "A deep dive into how Rajasthan's resilient desert flora became a beloved culinary treasure of Jaipur's feast tables.",
    dateLabel: "04 Dec 2026",
    publishedDetailLabel: "Published on Dec 04, 2026",
    readTimeLabel: "5 min read",
    rating: "4.8",
    commentCount: 68,
    imageUrl: "/images/blog/ker-sangri-story.webp",
    imageAlt:
      "Traditional earthen clay handi pot filled with spicy desert Ker Sangri tempered with whole red chillies",
    authorName: blogAuthorDefault.name,
    authorRole: blogAuthorDefault.role,
    authorBio: blogAuthorDefault.bio,
    authorAvatarUrl: blogAuthorDefault.avatarUrl,
    introParagraph:
      "Out of prickly Khejri pods and wild caper berries thriving across sunlit sand dunes came Ker Sangri—a dry, tangy-smoky delicacy now proudly anchored at every royal celebration in Jaipur.",
    sections: [
      {
        id: "desert-harvest",
        heading: "1. Harvesting Ker & Sangri from Khejri Trees",
        paragraphs: [
          "During harsh summers across Marwar and Shekhawati, villagers hand-gather green ker berries and slender sangri beans, curing them carefully in earthen salt brines and sun-drying them so nutrients and crisp bite last year-round.",
        ],
      },
      {
        id: "amchur-magic",
        heading: "2. Why Amchur & Mustard Oil Unlock Its Flavour",
        paragraphs: [
          "Slowly sautéed in pure kachi ghani oil or clarified ghee with dry red chillies, raisins, fennel, and mango amchur powder, Ker Sangri develops remarkable complexity without a drop of onion or tomato.",
        ],
      },
    ],
    pullQuote: {
      text: "“Where rainfall stays scarce, every wild desert pod becomes spice and jewel in Rajasthani cooking.”",
      attribution: "Chef Rajeshwar Rathore",
    },
    trinityTitle: "Signature Notes of Ker Sangri",
    trinityItems: [
      { label: "Wild sun-cured ker berries", imageUrl: "/images/dishes/ker-sangri.webp" },
      { label: "Tender desert sangri pods", imageUrl: "/images/menu/chef-special/ker-sangri.webp" },
      { label: "Tangy amchur & red chilli roast", imageUrl: "/images/dishes/dal-baati-churma.webp" },
    ],
    pairedMenuItemId: "ker-sangri",
    pairedDishTitle: "Ker Sangri",
  },
  {
    id: "pyaaz-ki-kachori-guide",
    slug: "pyaaz-ki-kachori-guide",
    isFeatured: false,
    categoryId: "authentic-recipes",
    tags: ["authentic-recipes", "chefs-secrets"],
    categoryLabel: "Authentic Recipes",
    detailEyebrow: "AUTHENTIC RECIPES",
    breadcrumbShort: "Crispy Pyaaz ki Kachori",
    title: "Step-by-Step Guide to Making Flaky, Crispy Pyaz ki Kachori at Home",
    excerpt:
      "Our master halwai shares tips on preparing the perfect spiced onion stuffing and achieving that authentic Jaipur crunch.",
    dateLabel: "28 Nov 2026",
    publishedDetailLabel: "Published on Nov 28, 2026",
    readTimeLabel: "7 min read",
    rating: "4.9",
    commentCount: 115,
    imageUrl: "/images/blog/pyaaz-kachori-guide.webp",
    imageAlt:
      "Wicker basket piled with golden crispy Rajasthani Pyaaz ki Kachori served with red onions and green mint chutney",
    authorName: blogAuthorDefault.name,
    authorRole: blogAuthorDefault.role,
    authorBio: blogAuthorDefault.bio,
    authorAvatarUrl: blogAuthorDefault.avatarUrl,
    introParagraph:
      "Every morning across Jaipur's Johari Bazaar and MI Road, fragrant steam rises from bubbling brass kadhais filled with golden puffed Pyaaz ki Kachori. Mastering its shatter-crisp pastry shell and caramelized onion-fennel filling takes patience, gentle heat, and two simple halwai secrets.",
    sections: [
      {
        id: "moyan-pastry",
        heading: "1. Getting the Moyan Fat-to-Flour Ratio Right",
        paragraphs: [
          "Rub warm melted ghee into refined maida alongside crushed carom seeds until the dry crumbs hold shape cleanly when pressed in your palm. Hydrate gradually with cool water and rest the dough twenty minutes covered under a damp cloth.",
        ],
      },
      {
        id: "slow-frying",
        heading: "2. Low-Flame Bubbling Oil for Uniform Puff",
        paragraphs: [
          "Drop filled kachoris only into gently warm oil—never smoking hot. Patient fifteen-minute frying builds dozens of crisp concentric pastry layers that stay crunchy hours after leaving the pan.",
        ],
      },
    ],
    pullQuote: {
      text: "“A great Pyaaz ki Kachori whispers when you crack its crust and lingers with warm fennel and dry mango sweetness.”",
      attribution: "Chef Rajeshwar Rathore",
    },
    trinityTitle: "The Perfect Kachori Trio",
    trinityItems: [
      { label: "Flaky ghee-rubbed moyan pastry", imageUrl: "/images/dishes/pyaaz-kachori.webp" },
      { label: "Caramelized fennel & onion masala", imageUrl: "/images/menu/chef-special/pyaaz-ki-kachori.webp" },
      { label: "Sweet tamarind & mint chutneys", imageUrl: "/images/menu/categories/starters.webp" },
    ],
    pairedMenuItemId: "pyaaz-ki-kachori",
    pairedDishTitle: "Pyaaz ki Kachori",
  },
  {
    id: "festive-feasts-jaipur",
    slug: "festive-feasts-jaipur",
    isFeatured: false,
    categoryId: "food-stories",
    tags: ["food-stories", "rajasthani-culture"],
    categoryLabel: "Food Stories",
    detailEyebrow: "FOOD STORIES",
    breadcrumbShort: "Festive Sweets of Jaipur",
    title: "Festive Feasts of Jaipur: Sweet Traditions from Ghevar to Churma",
    excerpt:
      "Exploring the rich culinary customs and traditional sweets that define Jaipur's royal festivals, weddings, and celebrations.",
    dateLabel: "22 Nov 2026",
    publishedDetailLabel: "Published on Nov 22, 2026",
    readTimeLabel: "5 min read",
    rating: "4.9",
    commentCount: 83,
    imageUrl: "/images/blog/ghevar-festive.webp",
    imageAlt:
      "Traditional Jaipur Malai Ghevar festive sweet topped with creamy rabri, pistachios, saffron threads, and rose petals on brass platter",
    authorName: blogAuthorDefault.name,
    authorRole: blogAuthorDefault.role,
    authorBio: blogAuthorDefault.bio,
    authorAvatarUrl: blogAuthorDefault.avatarUrl,
    introParagraph:
      "In the Pink City, every monsoon breeze of Teej, crimson twilight of Gangaur, and lamp-lit evening of Diwali carries the intoxicating scent of saffron, cardamom, and hot sugar syrup soaking delicately fried Ghevar.",
    sections: [
      {
        id: "honeycomb-ghevar",
        heading: "1. The Monsoon Craft of Honeycomb Ghevar",
        paragraphs: [
          "Pouring chilled batter in rhythmic threads from shoulder height into bubbling ghee forms Ghevar's lacy crisp honeycomb texture—specifically prized during Sawan when monsoon humidity keeps its delicate rabri topping rich and fresh.",
        ],
      },
      {
        id: "sweet-endings",
        heading: "2. From Gulab Jamun to Saffron Lassi pairings",
        paragraphs: [
          "At Jaipur Rasoi, festive feasts wind gently to a close with slow-simmered rosewater Gulab Jamun, almond-pista Churma, and cool Kesar Pista Lassi topped with roasted silvered pistachios.",
        ],
      },
    ],
    pullQuote: {
      text: "“Festivals in Jaipur begin on the street with marigold garlands and end around a brass thali rich with saffron and cardamom.”",
      attribution: "Chef Rajeshwar Rathore",
    },
    trinityTitle: "Festive Mithai Favourites",
    trinityItems: [
      { label: "Saffron pistachio rabri ghevar", imageUrl: "/images/menu/categories/desserts.webp" },
      { label: "Warm khoya gulab jamun", imageUrl: "/images/categories/desserts.webp" },
      { label: "Chilled kesar pista lassi", imageUrl: "/images/menu/categories/beverages.webp" },
    ],
    pairedMenuItemId: "gulab-jamun",
    pairedDishTitle: "Warm Kesar Gulab Jamun",
  },
];

export const blogCategoryFilters: BlogCategoryFilter[] = [
  { id: "all", label: `All Posts (${blogPosts.length})` },
  { id: "authentic-recipes", label: "Authentic Recipes" },
  { id: "rajasthani-culture", label: "Rajasthani Culture" },
  { id: "chefs-secrets", label: "Chef's Secrets" },
  { id: "spice-guide", label: "Spice Guide" },
  { id: "food-stories", label: "Food Stories" },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
