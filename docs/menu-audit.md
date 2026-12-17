# Jaipur Rasoi `/menu` — Codebase Audit & Reference Design Specification

## 1. Phase 1 Codebase Audit

### 1.1 Existing Architecture
- **Framework**: Next.js `16.4.6` App Router (`src/`), React `19.3.0`, TypeScript strict, Tailwind CSS v4 (`@tailwindcss/turbopack`), `gsap` `^3.15.1`.
- **Caching Config** (`next.config.ts`): `cacheComponents: true`, `partialPrefetching: true`. Runtime APIs (`cookies()`, `headers()`, `searchParams`) must sit inside `<Suspense>` boundaries or Route Handlers, while non-personalized catalog reads use `'use cache'` + `cacheLife(...)`.
- **Routes**: `/` only (`src/app/page.tsx`). No `/menu` route exists yet.
- **Data Layer**: Static TypeScript modules under `src/data/` (`navigation.ts`, `categories.ts`, `dishes.ts`, `hero-slides.ts`, `site-content.ts`) with no database connection, Prisma/SQLite setup, or `src/app/api/*` endpoints.
- **Typography & Tokens**: `Plus_Jakarta_Sans` (`--font-display-face`, 700/800) + `DM_Sans` (`--font-body-face`, 400–700) in `src/app/layout.tsx`; warm cream `#fbf6f0`, ink `#2a0f0c`, body `#4b3127`, sun `#fdd729`, sun-soft `#fdde5d`, accent `#e85d22`, cocoa `#4d281a`, umber `#402117`.

### 1.2 Reusable Components
- **Layout Chrome**: `Header` (`src/components/layout/Header.tsx`), `MobileNavigation`, `Footer`. *Required adjustment*: `Header` currently hardcodes `"Home"` as active (`l.label === "Home"`) and `navigation.ts` points `"Menu"` to `/#menu`. Both will become pathname-aware so `/` keeps `"Home"` highlighted and `/menu` highlights `"Menu"`, while preserving homepage appearance and layout.
- **UI Primitives**: `Container`, `Button`, `SectionHeading`, `Icon`, `Reveal`, `HeroYellowShape`, `Squiggle`, `BurstStrokes`.
- **Existing Cutouts (`public/images/`)**:
  - `dishes/laal-maas.webp`, `dishes/gatte-ki-sabzi.webp`, `dishes/ker-sangri.webp`, `dishes/pyaaz-kachori.webp` (transparent cutouts matching Chef's Special).
  - `hero/rajasthani-thali.webp`, `hero/dal-baati-churma-hero.webp`, `promotional/rajasthani-thali.webp` (high-res thali/platter cutouts).
  - `categories/desserts.webp`, `categories/beverages.webp` (usable stock cutouts for Desserts/Beverages; checked/upgraded as needed).

### 1.3 Missing Features & Required Additions
1. **Menu Route**: `/menu` (`src/app/menu/page.tsx`, `src/app/menu/loading.tsx`) with metadata & canonical URL.
2. **Authoritative Backend & Session Persistence**:
   - Unified `MenuItem` & `MenuCategory` service (`src/lib/menu/types.ts`, `catalog.ts`, `queries.ts`).
   - Since no production database or verified menu pricing table exists in the repository (only demo copy in `site-content.ts` and `"Starting from ₹349"` in homepage `WhyChooseUs.tsx`), screenshot prices (`₹449`, `₹349`, `₹299`, `₹129`) are **not** silently hardcoded as production prices; unpriced catalog items store `price: null` and display `"Price on request"`, while published unavailable items enforce `isAvailable: false`.
   - Route Handlers: `GET /api/menu`, `GET/POST/PATCH/DELETE /api/cart`, `GET/POST /api/wishlist` persisted via validated HTTP-only session cookies (`Cache-Control: no-store`), server-recomputed quantities/totals, availability guards (`409` on unavailable items), and client `StoreProvider` (`Cart` + `Wishlist` modal/drawer + live header badge sync on `/menu` without altering homepage resting badge `"2"`).
3. **Missing / Upgradable Menu Images (`public/images/menu/`)**:
   - Need exact composition isolated cutouts for Menu Categories that match Reference B (`Main Course` in two-handled copper/brass kadhai, `Breads` in round wicker basket, `Rice & Biryani` in hammered brass handi/bowl, clean dark plate `Starters` paneer tikka, two-bowl `Dal Baati Churma` with baatis, royal brass `Menu Hero` & `Promo` Rajasthani thali with baatis, dal, raita & onions).
4. **Potential Breaking Changes Avoided**:
   - Homepage `Header` active state and `Cart ("2")` resting appearance preserved on `/`.
   - Homepage section components and `globals.css` reveal behavior untouched.
   - Next.js `cacheComponents: true` honored by wrapping `searchParams` access in `<Suspense>` and using Route Handlers / client hydration for cookie-backed cart/wishlist state.

---

## 2. Menu Page Reference Measurements (`media_1796184648607_0874d11f.jpg`, scaled 1.5015× -> `1024 × 1538 px`)
- **Canvas Background**: `#fbf6f0` (warm cream); **Container**: `max-w-[1024px]` (`px-[28px]` -> `968px` content width; `xl:max-w-[1440px] xl:px-[60px]`).
- **01 Header** (`y = 0 – 55px`): `"Menu"` yellow pill (`#fdd729`, `font-bold`), cart badge top-right.
- **02 Menu Hero** (`y = 58 – 305px`): Left `— OUR MENU —` eyebrow (`11px`, wide tracked, short flank rules), two-line condensed `<h1>` `Explore / Our Menu` (`~48px`, `#2a0f0c`) + orange `BurstStrokes` top-right, muted description (`13px`). Right: asymmetric warm yellow blob (`#fdd95b`) supporting elevated 3/4 brass Rajasthani thali + `"Authentic / Rajasthani / Taste"` angled cursive accent on far right.
- **03 Category Navigation** (`y = 308 – 392px`): Single row of 8 large pill capsules (`~108×64px`, `rounded-[24px]`, gap `12px`): fine-line icon over concise label; active dark umber `#4d281a` (yellow icon, white text), inactive warm cream `#fdf4e9` (`#2a0f0c` icon/text). Horizontal scrollable on tablet/mobile.
- **04 Menu Categories** (`y = 415 – 890px`): Top row (`Menu Categories` condensed + golden `Squiggle` left, `View Full Menu ->` right); 4-col × 2-row grid (`gap: 14px`, card height `~188px`, `rounded-[18px]`): cream-to-pastel diagonal wash cards, subtle top-right lotus mandala watermark, top-left bold title & 2-line caption, bottom-left yellow circular `30px` arrow button, bottom-right isolated food cutout.
- **05 Chef's Special** (`y = 910 – 1152px`): Full-container rounded dark panel (`bg-umber #402117`, `rounded-[22px]`). Left intro column with white chef hat + 3 yellow strokes + `Chef's / Special` white condensed heading + yellow squiggle; right 4-column grid of crisp white vertical product cards (`rounded-[16px]`, `#fffdf9`, `p-3`), top-right circular wishlist heart button, large upper dish cutout, bottom-left dish title + price/availability line, bottom-right yellow circular `+` button.
- **06 Rajasthani Thali Promotion** (`y = 1170 – 1378px`): Full-container rounded warm banner (`#fdf2e2`, `rounded-[22px]`), left `Rajasthani / Thali` heading + subtitle + yellow `Order Now ->` CTA; center-right large yellow organic oval backdrop + oversized brass thali + subtle Hawa Mahal architectural etching right edge.
- **07 Footer** (`y = 1400 – 1538px`): Shared dark umber `Footer`.
