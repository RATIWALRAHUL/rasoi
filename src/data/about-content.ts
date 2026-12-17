export type AboutSpecialItem = {
  id: string;
  icon: "cloche" | "leaf" | "hat" | "heart";
  title: string;
  description: string;
  badgeBgClass: string;
  badgeTextClass: string;
};

export type AboutValueItem = {
  id: string;
  icon: "users" | "leaf" | "diamond";
  title: string;
  description: string;
  cardBgClass: string;
  iconWrapClass: string;
};

export type AboutStatItem = {
  id: string;
  icon: "cloche" | "users" | "pin" | "rosette";
  value: string;
  label: string;
  isNumeric: boolean;
};

/**
 * Editable editorial content configuration for `/about`.
 * Brand copy (journey narrative, chef note, quote, and heritage narrative) reflects
 * approved design direction pending formal legal/management sign-off.
 */
export const aboutPageContent = {
  hero: {
    eyebrow: "About Us",
    titleTop: "The Story of",
    titleBottom: "Jaipur Rasoi",
    description:
      "A place where the royal flavours of Rajasthan meet warm hospitality and a love for good food.",
    primaryCta: { label: "Explore Our Menu", href: "/menu" },
    secondaryCta: { label: "Find a Store", href: "/#contact" },
    image: {
      src: "/images/about/hero/hawa-mahal.webp",
      width: 1200,
      height: 760,
      alt: "Daylight photograph of the pink sandstone facade and intricately carved jharokha windows of Hawa Mahal in Jaipur",
    },
  },
  journey: {
    heading: "Our Journey",
    // Draft brand narrative aligned to the approved reference design pending stakeholder approval.
    paragraphs: [
      "Jaipur Rasoi was born from a simple passion — to bring the authentic taste of Rajasthan to food lovers everywhere. Inspired by Jaipur's rich culinary heritage and royal dining traditions, we serve time-honoured recipes made with fresh, quality ingredients and a whole lot of love.",
    ],
    image: {
      src: "/images/restaurant/dining-hall-v2.webp",
      width: 1200,
      height: 800,
      alt: "Warm lantern-lit Indian restaurant dining hall with wooden tables and sunlit arched windows (illustrative ambience photo)",
    },
  },
  specials: {
    headingLines: ["What Makes", "Us Special?"] as const,
    items: [
      {
        id: "recipes",
        icon: "cloche",
        title: "Authentic Recipes",
        description: "Traditional Rajasthani flavours, just as they're meant to be.",
        badgeBgClass: "bg-[#faf0ca]",
        badgeTextClass: "text-[#8b630c]",
      },
      {
        id: "ingredients",
        icon: "leaf",
        title: "Fresh Ingredients",
        description: "Locally sourced, carefully selected, and always fresh.",
        badgeBgClass: "bg-[#e3efd5]",
        badgeTextClass: "text-[#4c7c28]",
      },
      {
        id: "chefs",
        icon: "hat",
        title: "Experienced Chefs",
        description: "A team that blends tradition with culinary expertise.",
        badgeBgClass: "bg-[#fbe1e4]",
        badgeTextClass: "text-[#b64852]",
      },
      {
        id: "hospitality",
        icon: "heart",
        title: "Warm Hospitality",
        description: "Because great food tastes even better with a warm welcome.",
        badgeBgClass: "bg-[#e0eff9]",
        badgeTextClass: "text-[#2c668d]",
      },
    ] satisfies AboutSpecialItem[],
  },
  chef: {
    heading: "Meet Our Chef",
    // Draft description & unattributed team quote avoiding claims about named real employees.
    description:
      "Our culinary team is led by chefs who are passionate about preserving Rajasthani culinary traditions while adding a touch of modern finesse to every dish.",
    quote: "Our goal is simple — to serve food that feels like Rajasthan on a plate.",
    attribution: "Culinary Team, Jaipur Rasoi",
    image: {
      src: "/images/restaurant/chef.webp",
      width: 520,
      height: 520,
      alt: "Illustrative portrait of a smiling Indian culinary chef in white uniform and chef hat with arms crossed",
    },
  },
  values: {
    heading: "Our Values",
    items: [
      {
        id: "tradition",
        icon: "users",
        title: "Tradition",
        description: "Celebrating Rajasthan's rich food heritage.",
        cardBgClass: "bg-[#f9ede2]",
        iconWrapClass: "border-[#d88557]/35 bg-[#fdf5ed] text-[#a74728]",
      },
      {
        id: "quality",
        icon: "leaf",
        title: "Quality",
        description: "No compromise on taste or ingredients.",
        cardBgClass: "bg-[#eaf2df]",
        iconWrapClass: "border-[#6fa245]/35 bg-[#f4f9ed] text-[#457824]",
      },
      {
        id: "community",
        icon: "diamond",
        title: "Community",
        description: "Bringing people together over great food.",
        cardBgClass: "bg-[#e7f1f5]",
        iconWrapClass: "border-[#4b8bb0]/35 bg-[#f2f8fb] text-[#2b688d]",
      },
    ] satisfies AboutValueItem[],
  },
  heritage: {
    headingLines: ["A Taste of", "Jaipur's Heritage"] as const,
    description:
      "From royal thalis to rustic Rajasthani classics, every dish at Jaipur Rasoi tells a story of the Pink City's rich culture, traditions, and flavours.",
    image: {
      src: "/images/about/heritage/amber-fort.webp",
      width: 1200,
      height: 460,
      alt: "Panoramic daylight photograph of Amber Fort's golden sandstone walls atop the Aravalli hills in Jaipur",
    },
  },
} as const;
