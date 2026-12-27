# Supabase Setup Guide — Trilochan RCC

Follow these steps to connect the live Supabase PostgreSQL database, Authentication, and Storage buckets.

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project in a nearby region (for example, Mumbai `ap-south-1`).
2. Under **Project Settings → API**, copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Add them to your local `.env.local` (copied from `.env.example`) and to **Vercel → Project Settings → Environment Variables**.

> Never expose `SUPABASE_SERVICE_ROLE_KEY` in client-side code or prefix it with `NEXT_PUBLIC_`.

## 2. Run SQL Migration & Optional Seed Data

1. Open **SQL Editor** in your Supabase Dashboard.
2. Paste and run `supabase/migrations/0001_initial_schema.sql`.
   - Creates all 10 tables (`profiles`, `categories`, `products`, `product_images`, `product_variants`, `enquiries`, `gallery_images`, `site_settings`, `page_content`, `translations`).
   - Enables Row Level Security (RLS) on every table.
   - Creates public Storage buckets (`product-media`, `gallery-media`, `site-media`) with admin-only write policies.
3. Optionally paste and run `supabase/seed.sql` to populate verified `site_settings` defaults and clearly marked placeholder categories.

## 3. Configure Authentication (No Public Admin Registration)

1. Go to **Authentication → Providers → Email**.
2. Keep **Email** enabled.
3. Disable **Allow new users to sign up** so strangers cannot self-register.
4. Under **Authentication → URL Configuration**, add:
   - Site URL: your production domain (or `http://localhost:3000` for local dev)
   - Redirect URLs:
     - `http://localhost:3000/admin`
     - `https://YOUR-DOMAIN/admin`

## 4. Securely Create the First Administrator

1. In Supabase Dashboard, open **Authentication → Users → Add user → Create new user**.
2. Enter the owner's email and a strong password (never hardcode it in source code).
3. The database trigger `on_auth_user_created` automatically creates a `profiles` row with `role = 'viewer'`.
4. Promote **only that user** to `admin` in the **SQL Editor**:

```sql
update public.profiles
set role = 'admin'
where email = 'owner@your-verified-domain.example';
```

5. Verify access at `/admin/login`.

## 5. Verify Row Level Security (RLS)

- As an anonymous visitor (no session):
  - `SELECT` on `categories`, `products` (published & not archived), `gallery_images`, `site_settings`, `page_content`, `translations` succeeds.
  - `INSERT` on `enquiries` succeeds (via our rate-limited API endpoint).
  - `SELECT` on `enquiries` returns **0 rows / denied**.
  - `INSERT` / `UPDATE` / `DELETE` on products, categories, gallery, or settings is **denied**.
