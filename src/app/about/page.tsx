import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutStatistics } from "@/components/about/AboutStatistics";
import { JaipurHeritage } from "@/components/about/JaipurHeritage";
import { MeetOurChef } from "@/components/about/MeetOurChef";
import { OurJourney } from "@/components/about/OurJourney";
import { OurValues } from "@/components/about/OurValues";
import { WhatMakesUsSpecial } from "@/components/about/WhatMakesUsSpecial";
import { getAboutPageData } from "@/lib/about/queries";

const title = "Jaipur Rasoi About Us | Our Story & Rajasthani Food Heritage";
const description =
  "Discover Jaipur Rasoi's story, our passion for authentic pure-veg Rajasthani cuisine, fresh ingredients, warm hospitality and Jaipur's culinary heritage.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title,
    description,
    url: "/about",
    siteName: "Jaipur Rasoi",
    type: "website",
  },
};

export default async function AboutPage() {
  const { content, stats } = await getAboutPageData();

  return (
    <main id="main-content">
      <AboutHero content={content.hero} />
      <OurJourney content={content.journey} />
      <WhatMakesUsSpecial content={content.specials} />
      <AboutStatistics stats={stats} />
      <MeetOurChef content={content.chef} />
      <OurValues content={content.values} />
      <JaipurHeritage content={content.heritage} />
    </main>
  );
}
