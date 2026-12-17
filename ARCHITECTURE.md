# Architecture

```
src/app            layout.tsx (fonts, metadata, Header + Footer), page.tsx (composition), globals.css (tokens)
src/components/ui      Button, Container, SectionHeading, Icon, ScrollRow (client), FoodCard
src/components/layout  Header, MobileNavigation, Footer
src/components/home    HeroCarousel (client), MenuCategories, PopularDishes (client), ExperienceBanner,
                       WhyChooseUs, RestaurantStats, Testimonials, AppPromotion
src/data               hero-slides, categories, dishes, navigation, site-content (demo)
src/lib/tone.ts        pastel tone -> Tailwind class map
src/types/content.ts   shared content types
```

Rules: no barrels, no state libraries, no animation library (CSS transitions only), every export has a consumer, add a route/feature folder only when a real requirement exists.
