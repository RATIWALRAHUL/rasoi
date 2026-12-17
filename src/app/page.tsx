import { AppPromotion } from "@/components/home/AppPromotion";
import { ExperienceBanner } from "@/components/home/ExperienceBanner";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { MenuCategories } from "@/components/home/MenuCategories";
import { PopularDishes } from "@/components/home/PopularDishes";
import { RestaurantStats } from "@/components/home/RestaurantStats";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function HomePage() {
  return (
    <main id="main-content">
      <HeroCarousel />
      <MenuCategories />
      <PopularDishes />
      <ExperienceBanner />
      <WhyChooseUs />
      <RestaurantStats />
      <Testimonials />
      <AppPromotion />
    </main>
  );
}
