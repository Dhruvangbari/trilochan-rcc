# Learning Guide — Trilochan RCC Full-Stack Architecture

Welcome! This guide explains how the **Trilochan RCC** website is engineered, written specifically for a Computer Science engineering student learning full-stack web development.

Every major module follows the same 9-part mentorship structure.

---

## Module 1: Next.js App Router, Layouts & Route Groups

1. **What is being built?** The page routing skeleton (`app/(marketing)/`, `app/admin/`, `app/api/`).
2. **Why is it required?** Public pages need a shared navbar, footer, and floating WhatsApp button, while the admin dashboard needs a completely different sidebar layout without affecting public URLs.
3. **Which files are created or modified?**
   - `app/layout.tsx`, `app/(marketing)/layout.tsx`, `app/admin/(dashboard)/layout.tsx`, `app/admin/login/page.tsx`
   - Public pages: `app/(marketing)/page.tsx`, `products/page.tsx`, `products/[slug]/page.tsx`, `about/page.tsx`, `gallery/page.tsx`, `contact/page.tsx`
4. **How does the code work?** Folders wrapped in parentheses like `(marketing)` or `(dashboard)` are **Route Groups** — they organize layouts without adding `/marketing` or `/dashboard` to the URL. Brackets like `[slug]` create **dynamic routes** so one template serves every product from the database.
5. **How does the frontend communicate with the backend?** Most pages are **React Server Components (RSC)** by default, which fetch data directly on the server before sending HTML to the browser — reducing JavaScript shipped to mobile users.
6. **How does data flow?** Browser requests `/products/sample-fluted-concrete-planter` → Next.js calls `getProductBySlug(slug)` on the server → passes typed `Product` props into `<ProductDetailClient />` → browser renders interactive zoom & variants.
7. **Programming concepts used:** File-based routing, Server vs Client Components, dynamic segments, `Suspense` streaming boundaries (required with Next.js 16 `cacheComponents: true`).
8. **How can I test it?** Visit `/`, `/products`, `/products/sample-fluted-concrete-planter`, `/about`, `/gallery`, `/contact`, and `/does-not-exist` (custom 404).
9. **Common mistakes to avoid:**
   - Adding `"use client"` at the top of page files unnecessarily (increases bundle size and prevents direct server DB access).
   - Keeping both `app/page.tsx` and `app/(marketing)/page.tsx` (both map to `/` and conflict).
   - Forgetting to wrap `searchParams` / `cookies()` reads in `<Suspense>` when `cacheComponents: true` is enabled.

---

## Module 2: Design Tokens, Typography & Motion

1. **What is being built?** A custom industrial-luxury visual system using Charcoal (`#17191C`), Concrete White (`#F4F2ED`), Terracotta Orange (`#C64B2B`), and Industrial Grey (`#777B80`).
2. **Why is it required?** Centralizing colors, fonts, and spacing prevents random hex values from scattering across components and makes contrast accessibility maintainable.
3. **Files:** `styles/tokens.css`, `app/globals.css`, `app/layout.tsx`, `components/ui/MotionPrimitives.tsx`, `components/ui/ArchitecturalCursor.tsx`.
4. **How does it work?** CSS custom properties in `:root` define raw palette values and semantic aliases (`--canvas`, `--ink`, `--accent`). Tailwind CSS v4's `@theme inline` maps them to utility classes (`bg-canvas`, `text-ink`, `bg-accent-accessible`). Google Fonts (`Inter`, `Space Grotesk`, `IBM Plex Mono`, `Noto Sans Devanagari`) are self-hosted via `next/font/google`.
5. **Frontend/Backend:** Pure styling & client-side `motion/react` animations wrapped in `<MotionConfig reducedMotion="user">`.
6. **Data flow:** OS `prefers-reduced-motion` preference → React `MotionConfig` + CSS `@media (prefers-reduced-motion: reduce)` → disables or simplifies animations automatically.
7. **Concepts used:** Design tokens, semantic CSS naming, WCAG color contrast (notice `#AE3F22` is used on small text/buttons for > 5:1 contrast), progressive enhancement, Devanagari font fallback stacks.
8. **How to test?** Resize viewport across desktop/tablet/mobile; enable "Reduce Motion" in OS accessibility settings and verify transitions settle cleanly.
9. **Common mistakes to avoid:**
   - Writing unlayered CSS resets (`* { margin: 0 }`) in Tailwind v4 — always wrap resets in `@layer base`.
   - Using low-contrast orange text directly on pale backgrounds.

---

## Module 3: Multilingual Architecture (EN / MR / HI)

1. **What is being built?** A language switcher supporting English, Marathi (मराठी), and Hindi (हिन्दी) with persistence across visits.
2. **Why is it required?** Customers in Boisar East and Palghar communicate comfortably in Marathi, Hindi, and English.
3. **Files:** `locales/en.ts`, `locales/mr.ts`, `locales/hi.ts`, `locales/index.ts`, `hooks/useLanguage.tsx`, `components/ui/LanguageSwitcher.tsx`, `lib/utils/format.ts` (`pickLocalized`).
4. **How does it work?** `en.ts` defines the TypeScript `Dictionary` type. Both `mr.ts` and `hi.ts` implement that exact shape, so TypeScript flags missing translation keys at compile time. Database records store optional `_mr` and `_hi` columns resolved via `pickLocalized(locale, en, mr, hi)`.
5. **Frontend/Backend:** The selected locale is stored in both `localStorage` and a browser cookie (`trilochan_lang`), and updates `<html lang="...">`.
6. **Data flow:** User clicks `मराठी` → `setLocale("mr")` updates React Context → all subscribed components re-render immediately in Marathi → saved to `localStorage` + cookie for the next visit.
7. **Concepts used:** React Context API, `useMemo`/`useCallback`, TypeScript structural typing, graceful fallback chains (`mr → en`).
8. **How to test?** Click EN / मराठी / हिन्दी in the navbar, verify headings/buttons/Marathi tagline/Devanagari rendering, then refresh the page.
9. **Common mistakes to avoid:**
   - Reading `localStorage` directly inside `useState(() => ...)` during SSR (causes React hydration mismatch errors). Always sync after mount inside `useEffect`.

---

## Module 4: Repository Pattern, Supabase Schema & Local Demo Mode

1. **What is being built?** A dual-mode data layer supporting live **Supabase PostgreSQL** and a clearly marked **Local Demo Store** (`.data/demo-store.json`).
2. **Why is it required?** It keeps UI components completely decoupled from SQL queries and lets you run, inspect, and test the entire app locally even before Supabase credentials are connected.
3. **Files:** `types/database.ts`, `supabase/migrations/0001_initial_schema.sql`, `supabase/seed.sql`, `lib/supabase/*`, `services/demo-seed.ts`, `services/demo-store.ts`, `services/data-service.ts`.
4. **How does it work?** Every page and Server Action calls functions like `getProducts()` or `saveCategory()` inside `services/data-service.ts`. That module checks `isSupabaseConfigured()` and routes the call to Supabase or `.data/demo-store.json`.
5. **Frontend/Backend:** Database queries run only on the server; Row Level Security (RLS) in PostgreSQL provides a second layer of protection so anonymous visitors can never read customer `enquiries` or modify `products`.
6. **Data flow:** UI Form → Server Action / API Route → Zod validation → `requireAdminSession()` → `services/data-service.ts` → Supabase PostgreSQL (or `.data/demo-store.json`) → `revalidatePath()`.
7. **Concepts used:** Repository/Adapter pattern, relational modeling (1-to-many `products → product_images` & `product_variants`), foreign keys (`on delete cascade` vs `on delete set null`), indexes, triggers (`updated_at`), UUID primary keys, RLS policies, `SECURITY DEFINER` helper `is_admin()` to avoid recursive policy queries.
8. **How to test?** Without `.env.local`, add/edit a product or submit an enquiry — verify `.data/demo-store.json` updates and persists across refreshes. With Supabase configured, run the SQL migration and verify queries via the Supabase Dashboard.
9. **Common mistakes to avoid:**
   - Putting `SUPABASE_SERVICE_ROLE_KEY` in any `NEXT_PUBLIC_` variable or Client Component (it bypasses all RLS!).
   - Calling `getSession()` instead of `getUser()` on the server (`getUser()` verifies the JWT signature with Supabase Auth).

---

## Module 5: Enquiry Form, Security & WhatsApp Integration

1. **What is being built?** A validated customer enquiry pipeline, rate limiting, spam protection, CSV export, safe image uploads, and URL-encoded WhatsApp links.
2. **Why is it required?** Public forms are common targets for spam, malformed data, XSS, and CSV formula attacks.
3. **Files:** `lib/validation/schemas.ts`, `lib/security/index.ts`, `lib/whatsapp/index.ts`, `features/enquiries/EnquiryForm.tsx`, `app/api/enquiries/route.ts`, `app/api/admin/enquiries/export/route.ts`, `app/api/admin/upload/route.ts`.
4. **How does it work?**
   - **Client validation:** React Hook Form + Zod (`zodResolver`) gives instant feedback.
   - **Server validation:** `POST /api/enquiries` re-validates with the exact same `enquirySchema` (never trust client validation alone!), checks the hidden `website` honeypot field, and applies a sliding-window rate limiter (6 requests per 10 min per IP).
   - **File upload defense:** Checks file size (≤ 5 MB), declared MIME type, AND reads the actual file header **magic bytes** so a renamed `.exe` or `.svg` pretending to be `.png` is rejected.
   - **CSV export defense:** `sanitizeCsvCell()` prefixes cells starting with `=`, `+`, `-`, `@` with a single quote so Excel cannot execute injected formulas.
   - **WhatsApp:** `encodeURIComponent()` safely encodes spaces, newlines, and Unicode (Marathi/Hindi/English).
5. **Concepts used:** Defence-in-depth, shared schema validation, HTTP 429 rate limiting, magic-byte inspection, CSV injection prevention, URL encoding.
6. **How to test?** Run `npm test` to execute automated unit tests covering every helper; submit the form with invalid phone numbers, then valid info, and check `/admin/enquiries`.
7. **Common mistakes to avoid:**
   - Validating forms only in the browser.
   - Returning raw PostgreSQL/stack-trace errors to public users.
   - Trusting `file.name` extensions without verifying binary magic bytes.

---

## Module 6: Admin Dashboard & Authentication (Next.js 16 `proxy.ts`)

1. **What is being built?** A protected owner portal at `/admin` with login at `/admin/login`.
2. **Why is it required?** The business owner must manage products, categories, gallery, enquiries, contact details, and SEO metadata without touching source code.
3. **Files:** `proxy.ts`, `services/auth-service.ts`, `features/admin/actions.ts`, `features/admin/AdminLoginClient.tsx`, `features/admin/AdminShell.tsx`, `app/admin/**`.
4. **How does it work?**
   - Next.js 16 replaced `middleware.ts` with `proxy.ts`. Our `proxy.ts` refreshes Supabase session cookies.
   - Every `/admin/(dashboard)` Server Component AND every Server Action/API route calls `requireAdminSession()` — never relying solely on `proxy.ts`.
   - When Supabase is NOT configured, production builds **lock `/admin/login` completely**; only local `next dev` shows a clearly labeled *"Open Local Demo Sandbox (Dev Only)"* button with zero hardcoded passwords.
5. **Concepts used:** RBAC (`admin` vs `viewer` in `profiles`), HttpOnly cookies, Server Actions (`"use server"`), cache invalidation (`revalidatePath`).
6. **How to test?** Visit `/admin` without logging in — confirm redirect to `/admin/login`. Enter Local Demo Sandbox in dev, create a category/product, and verify it appears live on `/products`.
7. **Common mistakes to avoid:**
   - Hardcoding an admin password in code or Git.
   - Allowing public sign-up on an admin portal.
   - Hiding admin UI buttons on the client without enforcing authorization on the server.

---

## Module 7: Technical & Local SEO

1. **What is being built?** Metadata, canonical URLs, `sitemap.xml`, `robots.txt`, dynamic Open Graph card (`opengraph-image.tsx`), and Schema.org JSON-LD (`LocalBusiness` + conditional `Product`).
2. **Why is it required?** Helps local homeowners, contractors, and builders searching for cement/RCC products in Boisar and Palghar discover Trilochan RCC accurately.
3. **Files:** `config/seo.ts`, `lib/seo/json-ld.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`, `app/layout.tsx`, `app/(marketing)/products/[slug]/page.tsx`.
4. **How does it work?**
   - `robots.ts` blocks crawlers from `/admin` and `/api/admin/`.
   - `sitemap.ts` automatically lists static routes plus every published product slug.
   - `LocalBusiness` JSON-LD includes only verified details (name, phone, Boisar East address, map URL). **Zero fake star ratings or fake geo coordinates.**
5. **How to test?** Visit `/sitemap.xml`, `/robots.txt`, and `/opengraph-image`, and inspect `<head>` meta tags & `<script type="application/ld+json">` in View Page Source.
6. **Common mistakes to avoid:** Keyword stuffing, adding fake review stars in JSON-LD, or indexing `/admin`.

---

## Module 8 (Phase 3): Complete Responsive Web Design & Real Photography Pipeline

This module explains how **Trilochan RCC** adapts seamlessly from a `320px` smartphone to a `2560px` ultrawide monitor using **one responsive codebase**.

### 1. Responsive Web Design (Mobile-First)
- **What:** Designing layouts so they reflow naturally for phones, tablets, laptops, desktops, and ultrawide screens instead of building separate mobile websites.
- **How in our code:** Base CSS classes target small phones first (`grid-cols-1`, stacked buttons `w-full`), then larger screen overrides enhance the layout (`sm:w-auto`, `lg:grid-cols-3`, `2xl:grid-cols-4`).
- **Files:** `components/sections/HomeExperience.tsx`, `features/products/ProductCatalogClient.tsx`, `features/products/ProductCard.tsx`.

### 2. Browser Viewport & Safe Areas
- **What:** The visible window area inside the browser (for example `390 × 844` on modern phones). Without the viewport meta tag, phones zoom out to imitate a desktop monitor.
- **How in our code:** In `app/layout.tsx`, `export const viewport` sets `width: "device-width"`, `initialScale: 1`, and `viewportFit: "cover"`. In `app/globals.css`, `.pb-safe` and `.pt-safe` use `env(safe-area-inset-bottom)` / `env(safe-area-inset-top)` so sticky bars never hide behind iPhone notches or gesture bars.
- **Mobile Bottom Bar clearance:** `app/(marketing)/layout.tsx` wraps `<SiteFooter />` in `pb-16 md:pb-0` so the fixed `<MobileActionBar />` (`components/layout/MobileActionBar.tsx`) never covers footer links or buttons.

### 3. CSS Media Queries & Tailwind CSS Breakpoints
- **What:** Media queries apply styles conditionally when screen width, orientation, or pointer capabilities match a rule.
- **Tailwind Breakpoints used in this project:**
  - Default (`< 640px`): Android/iPhone portrait (1-col or compact 2-col via `min-[420px]:grid-cols-2`)
  - `sm:` (`>= 640px`): Large phones & small landscape
  - `md:` (`>= 768px`): Tablets portrait (iPad / Android tablets)
  - `lg:` (`>= 1024px`): Tablets landscape & laptops (desktop navbar + sticky product filter sidebar!)
  - `xl:` (`>= 1280px`): Standard desktop PCs
  - `2xl:` (`>= 1536px`): Wide & ultrawide monitors (4-column product grid inside `max-w-[96rem]` container)
- **Non-width media queries in our code:**
  - `app/globals.css`: `@media (min-width: 640px)` keeps form inputs at `16px` on phones (preventing iOS Safari auto-zoom!) and scales them to `14px` on larger screens.
  - `app/globals.css`: `@media (prefers-reduced-motion: reduce)` respects OS motion sensitivity settings.

### 4. CSS Grid vs Flexbox
- **CSS Grid (2D — rows AND columns):** Best for page layouts, card catalogues, and mosaics.
  - *Example:* `features/products/ProductCatalogClient.tsx` uses `grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4`.
  - *Example:* `components/sections/HomeExperience.tsx` hero uses `lg:grid-cols-12` (6 cols typography, 6 cols real product photo mosaic).
- **Flexbox (1D — single row OR column):** Best for navbars, action buttons, and keeping card footers aligned at the bottom.
  - *Example:* `features/products/ProductCard.tsx` uses `flex h-full flex-col justify-between` so every card's WhatsApp/Add Quote buttons align horizontally even when titles wrap to two lines.

### 5. Fluid Typography (`clamp()`)
- **What:** Font size scales smoothly between a minimum and maximum value instead of jumping abruptly at breakpoints.
- **How in our code:** In `app/globals.css`:
  ```css
  .text-hero-fluid {
    font-size: clamp(2rem, 1.25rem + 3.2vw, 4.75rem);
    line-height: 1.04;
  }
  ```
  On a `320px` phone it stays crisp (`~2rem / 32px`), while on a `2560px` ultrawide it grows gracefully to `4.75rem / 76px`.

### 6. Responsive Images, Optimization & Lazy Loading
- **What:** Shipping a 4 MB raw camera JPEG to a mobile user destroys loading speed and data usage.
- **Pipeline in this project:**
  1. All 19 original `.jpg.jpeg` photos are preserved untouched in `assets/originals/`.
  2. Optimized WebP website copies (max 1400px long side, **6.51 MB total vs 47.60 MB raw — 86% smaller!**) live in `public/images/products/` with descriptive SEO filenames.
  3. Third-party branded/attributed items (Facebook screenshot `"Ajit Gautam"`, `"PROFILE SOLUTION"` logo wall, `"ANG / HD / SEWER"` cover) are held untouched in `assets/originals/flagged-for-review/` and surfaced in `/admin/gallery` for owner verification.
  4. `<SafeImage />` (`components/ui/SafeImage.tsx`) wraps Next.js `<Image />` with `fill`, explicit `aspect-[4/3]` containers (preventing **Cumulative Layout Shift / CLS**!), accurate `sizes="..."` attributes (so phones download small variants while ultrawide displays stay sharp), `priority` for above-the-fold hero shots, and `loading="lazy"` for below-the-fold images.

### 7. Touch vs Mouse Interactions
- **Touch targets:** Interactive controls use `min-h-11` (`44px+`) so thumbs tap accurately on phones and tablets.
- **Custom desktop cursor:** `components/ui/ArchitecturalCursor.tsx` checks `window.matchMedia("(pointer: fine) and (hover: hover)")` so it **never** activates on touchscreens or tablets without a hovering mouse.
- **Hover effects:** Product card scale transitions are scoped with `md:group-hover:scale-105` so touchscreens never get stuck in hover states.
- **Bulk Quote Drawer & Confirm Dialog:** Replacing `window.confirm()` with `<ConfirmDialog />` (`components/ui/ConfirmDialog.tsx`) and providing a slide-over `<QuoteBagDrawer />` (`features/quote-bag/QuoteBagDrawer.tsx`) gives touch-friendly mobile workflows for both customers and the business owner.

### 8. Common Mistakes to Avoid
- Hardcoding fixed pixel widths like `w-[1200px]` (causes horizontal scrolling on phones).
- Using form inputs smaller than `16px` on mobile (triggers forced browser zoom).
- Putting `loading="lazy"` on the main hero image (hurts Largest Contentful Paint / LCP).
- Letting sticky bottom bars overlap the last button or footer link.
- Using raw `<img>` tags without aspect ratios (causes page content to jump as images load).

---

## Module 9 (Phase 4): Simplified UI/UX & Smart Business Features

This phase turns the site into a simple, practical, customer-friendly platform usable by visitors of all ages — with zero paid AI APIs and zero invented product claims.

### New Smart Features & Responsible Files
| Feature | Key Files | Frontend ↔ Backend / Data Flow |
| --- | --- | --- |
| **Simplified Clean White / Light-Grey / Terracotta UI** | `styles/tokens.css`, `app/globals.css`, `components/layout/SiteHeader.tsx`, `components/layout/MobileActionBar.tsx`, `components/sections/HomeExperience.tsx` | Pure CSS variables + Server Component shell; subtle transitions only, removing decorative cursor/heavy animations. |
| **Quotation Basket, Favourites, Compare & Recently Viewed** | `hooks/useQuoteBag.tsx`, `features/quote-bag/QuoteBagDrawer.tsx`, `features/products/ProductCard.tsx`, `features/products/ProductCatalogClient.tsx`, `features/products/ProductDetailClient.tsx` | Stored privately in browser `localStorage` — **no customer login needed**. Combined enquiries open directly in WhatsApp (`wa.me/919503920884?text=...`) or prefill `/contact`. |
| **RCC Compound Wall Estimator** | `features/estimator/WallEstimator.tsx`, `app/(marketing)/estimator/page.tsx`, `app/admin/(dashboard)/estimator/page.tsx`, `features/estimator/AdminEstimatorSettingsManager.tsx` | Reads optional verified panel width/rate from `estimator_settings` (Supabase or `.data/demo-store.json`). Calculates net length `(total − gate)` and `Math.ceil(netFeet / widthFeet)` client-side. Clearly disclaims it is NOT a structural design tool. |
| **Bulk Order Enquiry** | `features/enquiries/BulkOrderForm.tsx`, `app/(marketing)/bulk-order/page.tsx`, `app/(marketing)/api/enquiries/route.ts`, `app/admin/(dashboard)/bulk-orders/page.tsx` | Zod-validated `POST /api/enquiries` with `enquiry_type: "bulk"` + honeypot + rate limiting → stored in `public.enquiries` (RLS: admin read only). |
| **Rule-Based Product Helper** | `features/products/ProductAssistant.tsx` | Pure client-side decision tree mapping customer intent (`Compound Wall`, `Garden Decoration`, etc.) directly to real database product slugs — zero external AI cost or hallucinated specs. |
| **Contact Quick Tools & vCard** | `components/ui/ContactQuickTools.tsx`, `app/api/contact/vcard/route.ts` | Copy phone number, Web Share API, and `GET /api/contact/vcard` returning RFC-standard `text/vcard` (`.vcf`) built dynamically from `site_settings`. |
| **Printable & Downloadable Catalogue** | `app/(marketing)/catalogue/page.tsx`, `features/catalogue/PrintableCatalogueClient.tsx`, `app/globals.css` (`@media print`) | Dynamic Server Component pulling latest products/photos. Supports Full Catalogue or Selected Products (`?items=slug1,slug2`) using browser **Save as PDF / Print**. |
| **FAQ & 4-Step Ordering Guide** | `components/ui/FaqAccordion.tsx`, `locales/en.ts`, `locales/mr.ts`, `locales/hi.ts` | Translated across English, Marathi, and Hindi without promising unconfirmed delivery, installation, or customization. |
| **Admin Bulk Actions, Private Notes & First-Party Analytics** | `features/products/AdminProductsManager.tsx`, `features/enquiries/AdminEnquiriesManager.tsx`, `app/api/analytics/route.ts`, `components/ui/AnalyticsPing.tsx`, `app/admin/(dashboard)/page.tsx` | Server Actions guarded by `requireAdminSession()`. Anonymous event counters (`page_view`, `product_view`, `whatsapp_click`, `estimator_use`) store **no cookies or PII**. |
| **Dynamic Product Share Previews** | `app/(marketing)/products/[slug]/opengraph-image.tsx` | Generates branded Open Graph PNG previews automatically for every product link shared on WhatsApp/social media. |
| **Additive SQL Migration** | `supabase/migrations/0002_phase4_features.sql` | Adds bulk enquiry columns + `admin_notes`, `estimator_settings`, and `analytics_events` with RLS enabled. |

---

## Module 10 (Final Production Optimization): DevOps, Security, SEO & QA

### 1. Development vs Production
- **Development (`npm run dev`):** Hot reload, detailed error overlays, unminified code for debugging. In our project, `next dev` allows the clearly labeled Local Demo Sandbox ONLY when Supabase is unset.
- **Production (`npm run build && npm run start` / Vercel):** Optimized, minified bundles, strict security headers, cached static pages, and **locked `/admin/login`** when Supabase is unset.

### 2. Git & GitHub Workflow
- **Git** tracks every change locally so you can roll back mistakes safely. **GitHub** hosts your repository in the cloud.
- Always keep a business repository **Private** unless you intentionally want the public to see your code.
- **Golden rule:** Verify `.gitignore` excludes `node_modules/`, `.next/`, `.env*` (except `.env.example`), `.data/`, and `public/uploads/` before committing. Never commit passwords or API keys.

### 3. CI/CD (Continuous Integration / Continuous Deployment)
- **CI (`.github/workflows/ci.yml`):** Every push or Pull Request to `main` automatically runs: `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` → `npm run build`. If any check fails, the release is flagged immediately.
- **CD (Vercel):** Connecting your private GitHub repo lets Vercel build preview URLs for branches and auto-deploy `main` to production — only after you authorize the connection. Keep separate **Preview** and **Production** environment variables so test deployments never modify live customer data.

### 4. Hosting, DNS & Custom Domains
- **Hosting (Vercel):** Serves your built Next.js App Router pages, Server Components, API routes, and optimized images globally.
- **DNS:** Connects your domain name (e.g. `trilochanrcc.com`) to Vercel using `A` / `CNAME` records. Set one canonical version (`www` redirects to non-`www`, or vice versa) so Google doesn't treat them as duplicate websites.

### 5. HTTP vs HTTPS & Security Headers
- **HTTPS** encrypts data between customer browsers and the server (protecting enquiry forms and admin passwords).
- Our `next.config.ts` adds production security headers including `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, and `Permissions-Policy`.

### 6. Environment Variables
- Public settings safe for browsers start with `NEXT_PUBLIC_` (like `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SITE_URL`).
- Private server secrets (like `SUPABASE_SERVICE_ROLE_KEY`) must **never** start with `NEXT_PUBLIC_`, must **never** be imported in `"use client"` files, and stay in `.env.local` or Vercel Environment Settings.

### 7. Server-Side Rendering (SSR) & Static Prerendering
- Next.js 16 prerenders static HTML shells for fast loading on slow mobile networks (especially helpful across Boisar/Palghar) and streams dynamic parts inside `<Suspense>`.

### 8. Technical & Local SEO (Honest & Compliant)
- `sitemap.xml` (`app/sitemap.ts`) dynamically includes all public pages + product slugs + legal pages.
- `robots.txt` (`app/robots.ts`) asks search engines not to index `/admin` (remember: `robots.txt` is **NOT security** — real security comes from `proxy.ts`, `requireAdminSession()`, and PostgreSQL RLS!).
- Structured data (`lib/seo/json-ld.ts`) outputs `LocalBusiness`, `BreadcrumbList`, and conditional `Product` JSON-LD using **only verified details — zero fake reviews or ratings**.

### 9. Website Security Checklist Implemented
- Zod validation on BOTH client and server.
- Sliding-window rate limiting + honeypot anti-spam on `POST /api/enquiries`.
- Binary magic-byte inspection on image uploads (`lib/security/index.ts`).
- CSV formula injection protection on enquiry export (`sanitizeCsvCell`).
- Safe URL checks blocking `javascript:` / `data:` URLs.
- Supabase Row Level Security (RLS) keeping `enquiries` private to `role = 'admin'`.
- Server-side `supabase.auth.getUser()` + `requireAdminSession()` in every mutation.

### 10. Automated Testing
- Unit & integration tests (`npm test` using Node v24's built-in `node:test`) verify slug generation, WhatsApp formatting, wall estimator messaging, security helpers, Zod schemas, multilingual dictionaries, and JSON-LD integrity.
- End-to-end browser verification uses Playwright across viewports from `320px` to `2560px` to detect horizontal overflow, broken images, small mobile inputs, and broken interactions.

---

## Module 11: Advanced Animations, UX Feedback & Progressive Web Apps (PWA)

### 1. CSS Transitions vs CSS Keyframes
- **CSS Transitions** (`app/globals.css`, `.card-lift`) smoothly interpolate a property between two states (e.g., idle → hover). Wrapping hover lift inside `@media (hover: hover) and (pointer: fine)` prevents sticky hover states on touch screens.
- **CSS Keyframes** (`@keyframes loader-slide`) run repeating animations purely on the GPU compositor using `transform: translateX(...)` — powering `BrandedLoader.tsx` and `NavigationProgress.tsx` with zero JavaScript per frame.

### 2. Motion Animations & Animation Lifecycle
- The root app wraps everything in `<MotionConfig reducedMotion="user">` (`components/layout/Providers.tsx`), so Motion automatically disables non-essential movement when a visitor enables reduced motion in their OS settings.
- **`AnimatePresence`** lets components animate *out* before React unmounts them — used in `ToastProvider` (`hooks/useToast.tsx`), `BrandedLoader` (`components/ui/BrandedLoader.tsx`), `ScrollToTop` (`components/ui/ScrollToTop.tsx`), Quick Preview (`features/products/ProductCard.tsx`), and the mobile admin drawer (`features/admin/AdminShell.tsx`).
- **Shared-element `layoutId`** (`components/layout/SiteHeader.tsx`): `<motion.span layoutId="nav-active-indicator" />` glides the active terracotta underline cleanly between desktop navigation links using a spring physics curve.

### 3. Intersection Observer & Verified Animated Counters
- `AnimatedCounter` (`components/ui/MotionPrimitives.tsx`) uses Motion's `useInView()` (powered by the browser's `IntersectionObserver` API) to start counting from `0` to real database totals (`totalProductsCount`, `categories.length`, `galleryPreview.length`) only once the strip scrolls into view.
- If `useReducedMotionSafe()` returns `true`, it skips the `requestAnimationFrame` loop and shows the exact final number immediately.

### 4. React State, Loading States, Suspense & Skeleton Loaders
- Route-level `loading.tsx` files (`app/(marketing)/products/loading.tsx`, `app/admin/(dashboard)/loading.tsx`) work automatically with Next.js **Suspense** boundaries so visitors see layout-matched skeleton cards (`components/ui/Skeleton.tsx`) instead of blank white screens during navigation.
- `NavigationProgress` listens to internal `<a>` clicks to show an instant terracotta progress bar until `usePathname()` / `useSearchParams()` updates.

### 5. Toast Notifications
- `ToastProvider` (`hooks/useToast.tsx`) exposes `useToast().showToast(message, tone)` via React Context. It uses `role="status"` and `aria-live="polite"` so screen readers announce feedback when items are added to the quotation basket, favourited, compared, copied, or submitted.

### 6. Progressive Web App (PWA) & Safe Service Workers
- **`app/manifest.ts`** generates `/manifest.webmanifest` so mobile users can add Trilochan RCC to their home screen in standalone mode.
- **`public/offline.html`** honestly informs offline visitors that live availability and enquiry submissions require internet access, while still offering a direct `tel:+919503920884` button.
- **`public/sw.js`** caches **only** public static assets (`/_next/static/`, `/images/products/`, `/icon.svg`, `/offline.html`). It explicitly **bypasses** `/admin`, `/api/`, `/auth`, non-`GET` requests, and external `*.supabase.co` origins so private admin pages and customer enquiries are never cached.

### 7. Animation Performance & Accessibility
- Animate **`transform`** and **`opacity`** only (GPU-composited; no layout thrashing).
- Global `@media (prefers-reduced-motion: reduce)` rule in `app/globals.css` collapses CSS animation and transition durations to `0.01ms`.
- Common mistakes to avoid: never block initial content behind an artificial splash timer, never use fake progress percentages, and never require hover to reveal essential buttons.

---

## Module 12: Three.js, React Three Fiber, WebGL & 3D Virtual Showroom

### 1. Why React Three Fiber (R3F) + Three.js?
- **Three.js** is a JavaScript library that builds 3D scenes (meshes, lights, cameras, materials) and renders them using **WebGL** on the user's GPU.
- **React Three Fiber** (`@react-three/fiber`) lets us declare Three.js objects as normal React components (`<mesh>`, `<boxGeometry>`, `<meshStandardMaterial>`), keeping 3D state in sync with React UI controls like finish swatches and wall bay sliders.

### 2. 3D Coordinate System, Geometry & Meshes
- In Three.js, **Y is up**, **X is left/right**, and **Z points toward the viewer**.
- Every visible object is a **Mesh** = **Geometry** (the 3D shape vertices) + **Material** (how light reflects off the surface):
  - `LatheGeometry` (`features/showroom/ShowroomModels.tsx`) spins a 2D curve of `(radius, height)` points 360° around the Y-axis to form cement pots and pedestal urns.
  - `BoxGeometry` builds garden benches, chamber covers, jali bars, and compound wall planks/pillars.

### 3. Procedural Concrete Textures & Lighting
- Instead of downloading heavy external texture images, `useConcreteBumpTexture()` draws subtle speckled concrete grain onto an offscreen HTML `<canvas>` and wraps it in a `THREE.CanvasTexture`.
- `bumpMap` + `roughness={0.82–0.90}` makes concrete look matte and tactile rather than shiny plastic.
- Lighting combines a soft `ambientLight`, a shadow-casting key `directionalLight`, a subtle cool rim light, and `@react-three/drei`'s `<ContactShadows />` to ground each product on the floor.

### 4. Camera Controls & Responsive 3D Rendering
- `<OrbitControls />` handles mouse drag rotation, scroll zoom, touch drag, and pinch-to-zoom with damping (`enableDamping`) and `maxPolarAngle` so the camera never clips below the floor.
- `dpr={[1, 1.75]}` caps pixel density on ultra-high-DPI screens to keep mobile GPUs smooth and cool.

### 5. Performance: Lazy Loading & WebGL Fallback
- `VirtualShowroomClient.tsx` loads `ShowroomCanvas` via **`next/dynamic(..., { ssr: false })`**, so **zero Three.js bytes** download on the homepage or other routes!
- `detectWebGLSupport()` + `CanvasErrorBoundary` gracefully fall back to the **real product photograph** on devices without WebGL.
- Every 3D model in `/showroom` is explicitly labeled **"Approximate 3D Preview — Illustrative Only"** with a one-tap toggle to compare against the real yard photograph.


---

## Module 13 — Immersive Digital Showroom Architecture

### 1. 360° Equirectangular Panoramas & Inverted Spheres
A 360° photograph is stored as a **2:1 equirectangular** image (width = 2 × height). To view it from the inside using Three.js:
- Place the camera near the origin `(0, 0, 0.1)`.
- Wrap the image onto a large `SphereGeometry(500, 60, 40)` with `side={THREE.BackSide}` and `scale={[-1, 1, 1]}` so text and objects aren't mirrored.
- Hotspot pins convert spherical angles `(yaw, pitch)` into 3D Cartesian `(x, y, z)` coordinates via sine and cosine.
- **Project example:** [PanoramaCanvas.tsx](file:///d:/TriLochan/features/virtual-tour/PanoramaCanvas.tsx) and [VirtualTourClient.tsx](file:///d:/TriLochan/features/virtual-tour/VirtualTourClient.tsx).
- **Honest empty state:** When `tour_locations` in Supabase has zero owner-uploaded panoramas, `/virtual-tour` displays real yard photographs instead of a fabricated 360° scene.

### 2. GLB / GLTF / USDZ Models & Safe AR Gating
- **GLB / GLTF** (`.glb` binary, `.gltf` JSON) is the standard web 3D format rendered by `@react-three/drei`'s `useGLTF()`.
- **USDZ** (`.usdz`) is used by iOS Quick Look (`<a rel="ar" href="...">`). Android Scene Viewer accepts a GLB URL.
- **Honesty & Safety Rule:** In [ShowroomModels.tsx](file:///d:/TriLochan/features/showroom/ShowroomModels.tsx) and [showroom-service.ts](file:///d:/TriLochan/services/showroom-service.ts), `ar_enabled` is forced `false` unless an actual `glb_url` or `usdz_url` exists — preventing broken AR buttons or inaccurate sizing claims.

### 3. HTML5 `<canvas>` Interactive 2D Editors
Unlike DOM elements, an HTML5 `<canvas>` draws pixels directly via `CanvasRenderingContext2D`:
- Every drag, resize, or rotate clears the canvas (`ctx.clearRect`) and redraws the backdrop, contact shadows, product images, and selection outline.
- **Undo/Redo** stores immutable snapshots (`CanvasItem[][]`) with an active `historyIndex` cursor.
- **Privacy by design:** Customer room/garden photos uploaded via `<input type="file">` stay strictly in browser memory using `URL.createObjectURL(file)` and are revoked on cleanup (`URL.revokeObjectURL`) — zero server upload required!
- **Project example:** [GardenStudioClient.tsx](file:///d:/TriLochan/features/garden-studio/GardenStudioClient.tsx).

### 4. Mobile-Friendly Video Playback & Lazy Loading
- Videos inside [VideoGalleryClient.tsx](file:///d:/TriLochan/features/videos/VideoGalleryClient.tsx) use `preload="none"` and `playsInline` so mobile visitors don't burn data before pressing Play.
- Product Stories inside [ProductStories.tsx](file:///d:/TriLochan/features/stories/ProductStories.tsx) start **muted** (`muted={true}`) because modern browsers block unmuted autoplay.

### 5. Privacy-Conscious First-Party Analytics
- [AnalyticsPing.tsx](file:///d:/TriLochan/components/ui/AnalyticsPing.tsx) sends non-blocking `fetch("/api/analytics", { keepalive: true })` events with only `event_type`, `path`, optional `label`, and coarse `device_type` (`mobile`/`tablet`/`desktop`).
- Zero tracking cookies, zero IP storage, zero user fingerprinting.
- [analytics/page.tsx](file:///d:/TriLochan/app/admin/(dashboard)/analytics/page.tsx) separates **outbound contact clicks** (`call_click`, `whatsapp_click`, `directions_click`) from **actual submitted database enquiries** (`enquiries` + `visit_enquiries`) so owners never mistake a tap for a confirmed sale.

### 6. Multilingual Voice Search (Web Speech API)
- [VoiceSearchButton.tsx](file:///d:/TriLochan/features/products/VoiceSearchButton.tsx) invokes `window.SpeechRecognition` / `webkitSpeechRecognition` **only after an explicit button click** (never auto-activating the microphone).
- Supports `en-IN`, `mr-IN`, and `hi-IN` with regex phrase mapping (e.g., `सिमेंटच्या कुंड्या` → `pot`, `बागेसाठी बाक` → `bench`) plus graceful fallback text when the browser lacks speech recognition.

### 7. Relational Database Modeling, Storage & Feature Flags
- Migration [0004_immersive_showroom.sql](file:///d:/TriLochan/supabase/migrations/0004_immersive_showroom.sql) links `tour_hotspots.location_id` to `tour_locations.id` (`ON DELETE CASCADE`) so deleting a panorama automatically removes orphan pins.
- Media uploads go through [route.ts](file:///d:/TriLochan/app/api/admin/upload/route.ts), which validates magic bytes (`glTF` for `.glb`, `ftyp` for `.mp4`, EBML for `.webm`, and image headers for PNG/JPEG/WebP) before writing to the `showroom-media` bucket (25 MB limit).
- Date-bounded **feature flags** power `campaigns`: [CampaignBanner.tsx](file:///d:/TriLochan/components/ui/CampaignBanner.tsx) automatically renders only when `is_enabled` is true and `start_date <= today <= end_date`.


---

## Module 14 — Public Launch, Permissions, Core Web Vitals & Security Audits

### 1. Vercel Deployment Protection (Production vs Preview)
- Vercel projects can lock URLs behind **Vercel Authentication (SSO)**. The default `all_except_custom_domains` setting protects even the production `.vercel.app` domain — causing real customers to see a Vercel login wall!
- **Best-practice launch setting:** `ssoProtection.deploymentType = "preview"`.
  - Ordinary customers open `https://trilochan-rcc.vercel.app` with **HTTP 200** and zero sign-in.
  - Pull-request / branch **Preview deployments** stay private behind Vercel SSO.
  - Application-level admin routes (`/admin/*`, `/api/admin/*`) remain strictly protected by Supabase Auth + `public.is_admin()`.

### 2. Least-Privilege Browser `Permissions-Policy`
Set in [next.config.ts](file:///d:/TriLochan/next.config.ts):
```ts
Permissions-Policy: camera=(), microphone=(self), geolocation=(), browsing-topics=()
```
- **`microphone=(self)`** is required so Chrome/Safari allow the Web Speech API inside [VoiceSearchButton.tsx](file:///d:/TriLochan/features/products/VoiceSearchButton.tsx) (still gated on explicit button click!).
- **`camera=()`** stays restricted because our AR links hand off to native OS viewers (**iOS Quick Look** `rel="ar"` and **Android Scene Viewer**) and Garden Studio uploads photos via the OS file picker — **no `getUserMedia` video stream is needed**.

### 3. Core Web Vitals & Heavy Module Isolation
- **LCP (Largest Contentful Paint):** Above-the-fold hero photos in [HomeExperience.tsx](file:///d:/TriLochan/components/sections/HomeExperience.tsx) use `priority`, while below-the-fold gallery/QR/video assets use `loading="lazy"` and `preload="none"`.
- **CLS (Cumulative Layout Shift):** Every image and canvas container declares explicit aspect ratios (`aspect-[4/3]`, `aspect-[900/520]`, fixed `width`/`height` on QR SVG).
- **INP (Interaction to Next Paint) & Bundle Size:** Three.js (`ShowroomCanvas`, `PanoramaCanvas`) is loaded via `next/dynamic(..., { ssr: false })` only on `/showroom` and `/virtual-tour` — **never downloaded on the homepage!**

### 4. Production Debugging & Anonymous Security Testing
- **Anonymous public access check:** Fetch key routes with zero cookies or bypass tokens (`Invoke-WebRequest -MaximumRedirection 0`) to verify public routes return `HTTP 200`, `/api/admin/*` returns `HTTP 401`, and `/admin/enquiries` redirects (`HTTP 307`) to `/admin/login`.
- **Direct database RLS check:** Run a rolled-back SQL block under `SET LOCAL ROLE anon` to confirm:
  - `enquiries`, `visit_enquiries`, and `analytics_events` return **0 rows** anonymously.
  - `INSERT INTO public.products` throws `insufficient_privilege`.
- **Security Advisors review:** Verify every `SECURITY DEFINER` function (`is_admin()`, `track_enquiry_status()`) pins `SET search_path TO 'public'` and leaks zero private PII.


---

## Module 15 — Hyper-Realistic 3D Product Configurator

### 1. Three.js Geometry, `LatheGeometry` & `ExtrudeGeometry`
- **Mesh** = **Geometry** (vertices, triangles, normals, UVs) + **Material** (how light responds).
- **`LatheGeometry`** sweeps a 2D `[radius, height]` profile 360° around the Y-axis — ideal for hollow spiral pots, round ribbed pots, fluted chalices, pedestal urns, and bowl planters (`buildHollowLathe()` in [ShowroomModels.tsx](file:///d:/TriLochan/features/showroom/ShowroomModels.tsx)). By stepping down inside the outer curve, every pot gets a **true hollow interior** and bottom drainage hole ring instead of a fake flat lid!
- **`ExtrudeGeometry`** takes a 2D `THREE.Shape` with `Path` **holes** and pushes it into 3D with smooth bevels — used for hollow square pots, hollow rectangular troughs, and the geometric X-lattice ventilation cutouts in `JaliPanelModel`.

### 2. PBR Materials, UV Mapping & Procedural Texture Maps
Physically Based Rendering (`meshStandardMaterial`) simulates realistic matte concrete (never glossy plastic!) via 4 coordinated texture maps generated deterministically in [pbr-textures.ts](file:///d:/TriLochan/features/showroom/pbr-textures.ts):
1. **Base Color (`map`)**: subtle mineral trowel streaks and pore darkening (neutral greyscale so `color` tints cleanly to terracotta red, grey, ivory, blue, or yellow).
2. **Normal Map (`normalMap`)**: computed via a **Sobel gradient filter** from a procedural heightfield so micro-pores catch directional light without extra triangles.
3. **Roughness Map (`roughnessMap`)**: matte concrete `0.78–0.96` so edges stay natural and non-plastic.
4. **Ambient Occlusion (`aoMap`)**: darkens recessed air pockets slightly.
- **UV Mapping & Tiling:** `wrapS/wrapT = RepeatWrapping` with `repeat.set(2, 2)` lets compact 128/256/512px textures cover large slabs seamlessly.

### 3. Camera Projection, Coordinate Systems & Orbit Controls
- Three.js uses a **right-handed Y-up coordinate system** (`+Y` up, `+Z` toward viewer, `1 unit ≈ 1 metre`).
- **`PerspectiveCamera`** (`fov: 38`) creates natural depth; `CameraController` in [ShowroomCanvas.tsx](file:///d:/TriLochan/features/showroom/ShowroomCanvas.tsx) maps 6 presets (`front`, `rear`, `left`, `right`, `top`, `isometric`) relative to each model's bounding height/width.
- **`OrbitControls`** handles mouse drag, pan, scroll zoom, touch pinch-to-zoom, and emits `onEnd` camera coordinates so **Compare Mode** ([ShowroomComparePanel.tsx](file:///d:/TriLochan/features/showroom/ShowroomComparePanel.tsx)) synchronizes up to 3 cameras simultaneously!

### 4. GLB/GLTF Overrides, Model Scaling & Raycasting
- `useGLTF(url)` loads owner-uploaded **GLB/GLTF** models seamlessly inside `<ModelLoadBoundary>`, applying `model_scale` and `rotation_y_deg` from `product_3d_assets` (extended via [0005_3d_configurator.sql](file:///d:/TriLochan/supabase/migrations/0005_3d_configurator.sql)).
- **Raycasting** powers pointer picking in [Garden3DScene.tsx](file:///d:/TriLochan/features/garden-studio/Garden3DScene.tsx) (`onClick={(e) => { e.stopPropagation(); setSelectedUid(it.uid); }}`): Three.js casts a ray from the camera through the tapped pixel to select the closest placed bench or planter.

### 5. Measurement Annotations & Lossless Unit Conversions
- Stored database dimensions remain strictly in **centimetres (`*_cm`)**.
- [units.ts](file:///d:/TriLochan/lib/utils/units.ts) converts `cm → mm / in / ft` cleanly at display time with EN/MR/HI labels.
- [ShowroomOverlays.tsx](file:///d:/TriLochan/features/showroom/ShowroomOverlays.tsx) renders 3D `<Line>` dimensions with HTML labels **strictly when verified DB values exist**, otherwise displaying *"Contact owner for exact measurements."*

### 6. AR Placement, GPU Performance & Compression
- **AR** launches native OS viewers (**iOS Quick Look** `rel="ar"` USDZ / **Android Scene Viewer** GLB) strictly when `ar_enabled`, verified dimensions, and an actual model file all exist — zero unsolicited camera prompts.
- **GPU Optimization:**
  - Selectable **Low / Balanced / High** quality tiers scale texture resolution (`128`/`256`/`512`), `dpr`, `shadows`, `Environment` lightformers, and radial segments (`24`/`36`/`48`).
  - Explicit `dispose()` on geometries and `CanvasTexture`s prevents GPU memory leaks.
  - `webglcontextlost` / `webglcontextrestored` events fall back gracefully to real yard photographs.
  - When uploading real `.glb` files in `/admin/3d-assets`, compress geometry with **Draco / Meshopt** (`gltf-transform`) and textures with **KTX2 / WebP** to keep mobile downloads under a few MB.


---

## Module 16 — Performance Profiling, Caching & Admin Auth Hardening

### 1. Diagnosing Before Optimizing (Lighthouse + DB Profiling)
Real mobile Lighthouse baseline audits caught our **exact** bottlenecks:
- **`/showroom` TBT (`134,340 ms` → slashed!)**: `<ContactShadows>` without `frames={1}` re-rendered a blurred shadow-map render target **every single animation frame**, amplified by `autoRotate=true` on throttled mobile CPUs!
- **`/products` LCP (`3.2 s`)**: Above-the-fold product card images defaulted to `loading="lazy"`; adding `priority={idx < 2}` in [ProductCatalogClient.tsx](file:///d:/TriLochan/features/products/ProductCatalogClient.tsx) preloads the hero cards immediately.
- **`/` Duplicate DB query + artificial intro delay**: [page.tsx](file:///d:/TriLochan/app/(marketing)/page.tsx) previously called both `getProducts({ featuredOnly: true })` and `getProducts()`, and `BrandedLoader` blocked the screen with a hardcoded `620ms` timer (`350ms` fade) in `MarketingLayout`.

### 2. Per-Request Caching (`React.cache()`) & Missing Indexes
- **`React.cache()`** wraps `getSiteSettings()` in [data-service.ts](file:///d:/TriLochan/services/data-service.ts) so `MarketingLayout` and every child Server Component share **1 database query per HTTP request** with **zero cross-user leakage**.
- **Composite indexes** ([0006_perf_indexes.sql](file:///d:/TriLochan/supabase/migrations/0006_perf_indexes.sql)) cover `(is_published, sort_order)` on `product_videos`, `tour_locations`, and `manufacturing_steps`.

### 3. On-Demand 3D Rendering, Texture Caching & Viewport Pausing
- **On-demand rendering (`frameloop`)** inside [ShowroomCanvas.tsx](file:///d:/TriLochan/features/showroom/ShowroomCanvas.tsx):
  - `frameloop="never"` when scrolled off-screen (`IntersectionObserver`).
  - `frameloop="demand"` when static (0% continuous CPU/GPU draw!).
  - `frameloop="always"` only while the user enables Auto-Rotate inside the viewport.
- **`<ContactShadows frames={1} />`** bakes the contact shadow once per scene mount instead of 60 times per second!
- **Module-level PBR texture caching** ([pbr-textures.ts](file:///d:/TriLochan/features/showroom/pbr-textures.ts)) avoids recomputing 4 `ImageData` loops when switching between all 13 products.
- **Auto quality tier (`resolveGraphicsQuality`)** picks `low` / `medium` / `high` based on viewport width, CPU cores, and device memory.

### 4. Dynamic Imports & Code Splitting
- Heavy modules (`ShowroomCanvas`, `PanoramaCanvas`, `Garden3DScene`) load strictly via `next/dynamic(..., { ssr: false })` on their dedicated routes — keeping the homepage completely free of Three.js JavaScript!

### 5. Non-Enumerating Admin Password Recovery & Role Verification
- [actions.ts](file:///d:/TriLochan/features/admin/actions.ts) (`resetAdminPasswordAction`) triggers Supabase Auth's official `resetPasswordForEmail()` and always returns a neutral success message so attackers cannot probe which email addresses exist.
- Role escalation is strictly server-side: `profiles.role` defaults to `'viewer'`, and `signInAdminAction` signs out immediately if `profile?.role !== "admin"`.
