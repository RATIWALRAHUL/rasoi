# CLAUDE.md — Jaipur Rasoi

- Brand is **Jaipur Rasoi** only. Never reintroduce any previous brand name (code, copy, metadata, alt text, file names).
- Next.js App Router, `src/` layout, `@/*` → `src/*`, TypeScript strict, Tailwind v4. No Vite.
- Server Components by default; `"use client"` only on the smallest interactive leaf (`HeroCarousel`, `PopularDishes`, `ui/ScrollRow`).
- `app/page.tsx` only composes sections. Content lives in `src/data/*` (single source of truth); shared UI in `src/components/ui`, site chrome in `src/components/layout`, homepage sections in `src/components/home`.
- No dead links, fake counters, or invented business data. Demo figures/reviews live only in `src/data/site-content.ts` and are labelled demo.
- Images: only licensed files under `public/images/**`, recorded in `ASSET_SOURCES.md`. Use `next/image` with explicit sizes.
- Before finishing: `npm run lint`, `npm run typecheck`, `npm run build`, then browser QA.
