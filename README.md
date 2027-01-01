# Trilochan RCC — Business Website & Admin Portal

Simple, trustworthy, mobile-friendly website for **Trilochan RCC (त्रिलोचन आर. सी. सी.)**, a cement and RCC product business in **Boisar East, Chilhar Road, Palghar, Maharashtra, India**.


> **“Quality Cement & RCC Products in Boisar”**
> *“उत्तम दर्जा, वेळेत सेवा, ग्राहक समाधान हीच आमची ओळख!”*

## Key Features

- **Clean responsive design** (white, light grey, terracotta orange) across phones, tablets, laptops, desktops, and ultrawide screens.
- **Real business photography** (28 optimized WebP images in `public/images/products/`, originals preserved in `assets/originals/`).
- **7 Clear Categories:** RCC Compound Walls, Cement Pots, Garden Planters, Garden Benches, Chamber Covers, Cement Jali, Other RCC Products.
- **Smart Customer Features (no login needed):**
  - Quotation Basket (multiple items, quantities, custom notes, combined WhatsApp send, Print List)
  - Favourites, Side-by-Side Comparison (up to 3 products), Recently Viewed, Grid/List views
  - Rule-based Product Helper (`Help Me Choose`)
  - RCC Compound Wall Requirement Estimator (`/estimator`) with clear site-assessment disclaimer
  - Dedicated Bulk Order Enquiry Form (`/bulk-order`)
  - Dynamic Printable / PDF Catalogue (`/catalogue` — Full or Selected products)
  - Quick Contact tools: Call Now, WhatsApp, Copy Number, Share Website, Google Maps, `.vcf` Contact Card download (`/api/contact/vcard`)
- **Multilingual:** English, Marathi (मराठी), and Hindi (हिन्दी) with Devanagari font support.
- **Admin Dashboard (`/admin`):** Overview + first-party analytics, Products (Draft/Published + bulk updates), Categories, Images/Gallery (+ 3 flagged images audit queue), Customer Enquiries & Bulk Orders (search, filter, status, private notes, CSV export), Estimator Settings, Translated Site Content & SEO.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Setup (Supabase)

Run both migrations in order inside the Supabase SQL Editor:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_phase4_features.sql`
3. *(Optional)* `supabase/seed.sql`

Full Auth, Storage, RLS, and Vercel instructions are in [supabase/README.md](./supabase/README.md).

Without Supabase credentials in `.env.local`, the app runs in **Local Demo Mode** using `.data/demo-store.json` (gitignored). Production builds without Supabase keep `/admin/login` locked.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build check |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint check |
| `npm test` | Automated unit tests (`node --test`) |
| `npx tsc --noEmit` | Strict TypeScript check |


## Documentation

- [LEARNING.md](./LEARNING.md) — Beginner-friendly explanations for every module (including responsive design & Phase 4 features)
- [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md) — Architecture, asset audit, and changelog
- [assets/originals/MANIFEST.md](./assets/originals/MANIFEST.md) — Full photography manifest & 3 flagged third-party items held for owner verification
- [supabase/README.md](./supabase/README.md) — Supabase & Vercel deployment guide
