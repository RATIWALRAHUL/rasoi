# Jaipur Rasoi `/about` — Codebase Audit & Reference Spec (`docs/about-audit.md`)

## 1. Existing Architecture Audit
- **Framework & Rendering**: Next.js `16.4.6` App Router (`src/`), React `19.3.0`, TypeScript strict, Tailwind CSS v4, and `gsap` `^3.15.1` (`cacheComponents: true` & `partialPrefetching: true` in `next.config.ts`).
- **Existing Routes**: `/` (`src/app/page.tsx`), `/menu` (`src/app/menu/page.tsx`), and `/api/{menu,cart,wishlist}`. No `/about` route exists yet.
- **Navigation (`src/data/navigation.ts`, `src/components/layout/Footer.tsx`)**: `"About Us"` in primary nav and `"Our Story"` in footer previously targeted `/#experience`. Updating both links to `/about` enables active yellow pill highlighting automatically in pathname-aware `HeaderClient.tsx` without altering Header structure.
- **Reusable Shared Modules**:
  - Layout chrome: `Header`, `Footer`, `MobileNavigation`, `Container`
  - UI & Art primitives: `Icon`, `CountUp`, `Button`, `SectionHeading`, `Squiggle`, `BurstStrokes`, `HeroYellowShape`, `HawaMahalArtwork`
  - Menu catalog queries: `getMenuItems("all")`, `getPublishedCategoryCards()` (`src/lib/menu/queries.ts`) for dynamic server-verified dish/category counts.
- **Reused Authentic Assets**:
  - `public/images/restaurant/dining-hall-v2.webp` (CC0 heritage restaurant interior photograph from WordPress Photo Directory `244679fed0844ec48.95706991`).
  - `public/images/restaurant/chef.webp` (existing studio chef visual cutout over cream/yellow backdrop).

## 2. Business & Authenticity Decisions
- **Unverified Metrics Replaced (Section 11)**: Screenshot numbers `"50K+ Happy Foodies"`, `"2 Locations in Jaipur"`, and `"100+ Delicious Dishes"` are NOT verified production business facts in this repository. They are replaced cleanly with live verified values derived server-side (`13` Pure Veg Dishes, `8` Menu Categories, `Jaipur` Kitchen Origin, `100%` Pure Veg Heritage), reserving count-up motion strictly for verified numerical counts.
- **Draft Brand Narrative & Attribution (Sections 9, 12, 14)**: Story copy and chef philosophy quote are preserved in typed configuration (`src/data/about-content.ts`) with attribution safely scoped to `"Culinary Team, Jaipur Rasoi"` (avoiding false attribution of a stock/illustrative portrait or quote to a real named individual) and flagged as draft marketing copy pending business approval.

## 3. Reference Proportions (`media_1796190046117_d28227da.jpg`, `1024 × 1538 px`)
| Section | Vertical Range (approx.) | Target Visual Role |
|---|---:|---|
| 01 Header | `0–55 px` | Shared Header with active `About Us` yellow pill |
| 02 About Hero | `60–365 px` | Eyebrow + `The Story of Jaipur Rasoi` + 2 CTAs + Hawa Mahal mask |
| 03 Our Journey | `375–585 px` | Curved heritage interior image + story column |
| 04 What Makes Us Special | `610–755 px` | Left heading + 4 divided pastel-circle feature columns |
| 05 Restaurant in Numbers | `780–900 px` | Full-width dark-umber banner + desert Hawa Mahal/camel art + 4 stats |
| 06 Meet Our Chef | `915–1125 px` | 3-column chef visual + intro copy + cream quote card |
| 07 Our Values | `1145–1225 px` | Heading + 3 equal rounded pastel value pills |
| 08 Jaipur Heritage | `1240–1405 px` | Cream banner + curved Amber Fort photo + copy + chhatri pavilion line art |
| 09 Footer | `1435–1538 px` | Shared Jaipur Rasoi dark footer |
