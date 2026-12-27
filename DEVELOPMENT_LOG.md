# Development Log — Trilochan RCC

## Architecture Summary

- **Framework:** Next.js 16.5.3 (App Router, Turbopack, Cache Components, Partial Prefetching)
- **Language / UI:** TypeScript (strict), React 19, Tailwind CSS v4, Lucide React, Motion (lightweight transitions only)
- **Data Layer:** Dual-mode repository (`services/data-service.ts`) supporting live **Supabase PostgreSQL + Auth + Storage** AND clearly labeled **Local Demo Mode** (`.data/demo-store.json`, gitignored).
- **SQL Migrations:** `supabase/migrations/0001_initial_schema.sql` (base 10 tables + RLS + Storage) and `supabase/migrations/0002_phase4_features.sql` (bulk orders, private admin notes, `estimator_settings`, `analytics_events`).

## Photography Asset Audit (Preserved & Honest)

- **19 supplied originals** moved untouched to `assets/originals/` (raw 47.60 MB removed from `public/`).
- **28 optimized WebP copies** generated in `public/images/products/` (6.51 MB total — **86% smaller**).
- **3 images HELD unpublished** in `assets/originals/flagged-for-review/` (branding/watermarks NOT removed):
  1. `FLAGGED-third-party-red-white-bench-ajit-gautam.jpg.jpeg` — Facebook screenshot UI + attribution `"Ajit Gautam"`.
  2. `FLAGGED-third-party-logo-profile-solution-wall.jpg` — Green `"PROFILE SOLUTION"` logo on wall panels.
  3. `FLAGGED-embossed-ang-hd-sewer-cover.jpg` — Embossed `"ANG / HD / SEWER"` marking on cover.
- Manifest saved in `assets/originals/MANIFEST.md`.

## Phase 4 Completed Upgrades

- [x] Simplified clean white / light-grey / terracotta design system (readable typography, minimal animations, removed desktop crosshair cursor)
- [x] Exact 11-section homepage order with `"Quality Cement & RCC Products in Boisar"` headline and 4 primary CTAs (`View Products`, `Get a Quote`, `Call Now`, `WhatsApp`)
- [x] 7 clear categories: RCC Compound Walls, Cement Pots, Garden Planters, Garden Benches, Chamber Covers, Cement Jali, Other RCC Products
- [x] Enhanced catalogue: search, category/availability filters, Grid/List toggle, Favourites, Product Comparison (up to 3), Recently Viewed, Quantity selector, Share link, multi-photo zoom + full-screen lightbox
- [x] Quotation Basket (localStorage, no login) with quantity + custom notes + WhatsApp send + Print List
- [x] Interactive RCC Compound Wall Estimator (`/estimator` & homepage) with admin-configurable defaults (`estimator_settings`) and explicit site-assessment disclaimer
- [x] Dedicated Bulk Order Enquiry page (`/bulk-order`) persisted securely to `enquiries` (`enquiry_type = "bulk"`)
- [x] Lightweight rule-based Guided Product Helper (zero paid AI API)
- [x] Contact convenience: Floating WhatsApp (desktop), Mobile bottom bar (`Call` / `Products` / `WhatsApp`), Copy number, Web Share, Google Maps directions, `.vcf` vCard download (`/api/contact/vcard`)
- [x] Dynamic Printable / Downloadable Catalogue (`/catalogue`, Full or Selected products via `?items=slug1,slug2`)
- [x] Expandable FAQ + 4-step Ordering Guide across EN / MR / HI
- [x] Admin upgrades: Draft/Published badges, Bulk product updates, Bulk Orders view, Private admin notes, Estimator Settings manager, Marathi/Hindi content editor, first-party anonymous analytics summary, 16px+ mobile inputs across all forms
- [x] Dynamic product-specific Open Graph share previews (`app/(marketing)/products/[slug]/opengraph-image.tsx`)
