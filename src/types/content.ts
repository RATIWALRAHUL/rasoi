export type Tone =
  | "peach"
  | "butter"
  | "coral"
  | "sage"
  | "sand"
  | "rose"
  | "lilac"
  | "grey"
  | "sky"
  | "catPeach"
  | "catButter";

export type SiteImage = { src: string; width: number; height: number; alt: string };

export type HeroSlide = {
  id: string;
  title: string;
  titleTop: string;
  titleBottom: string;
  description: string;
  badgeLines: [string, string, string];
  image: SiteImage;
};

export type MenuCategory = { label: string; labelLines?: [string, string]; tone: Tone; image: SiteImage };

export type Dish = { slug: string; name: string; category: string; tone: Tone; image: SiteImage };

export type Testimonial = { name: string; quote: string; avatar: string };
