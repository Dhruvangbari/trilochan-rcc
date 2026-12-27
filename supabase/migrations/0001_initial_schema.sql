-- ============================================================================
-- Trilochan RCC — Initial PostgreSQL Schema & Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL (pgcrypto / gen_random_uuid)
--
-- Tables:
--   1. profiles
--   2. categories
--   3. products
--   4. product_images
--   5. product_variants
--   6. enquiries
--   7. gallery_images
--   8. site_settings
--   9. page_content
--  10. translations
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('admin', 'viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.availability_status as enum ('in_stock', 'made_to_order', 'out_of_stock');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.enquiry_status as enum ('new', 'contacted', 'resolved');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Shared updated_at trigger function
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles (linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role public.user_role not null default 'viewer',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper: check whether the current authenticated user is an admin.
-- SECURITY DEFINER prevents RLS recursion on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Automatically create a non-admin profile when an auth user is invited/created.
-- Promoting the FIRST admin MUST be done manually via SQL (see supabase/README.md).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', null),
    'viewer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  name_mr text,
  name_hi text,
  description text,
  description_mr text,
  description_hi text,
  image_url text,
  image_alt text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_active_order
  on public.categories (is_active, sort_order);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. products
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 160),
  name_mr text,
  name_hi text,
  short_description text,
  short_description_mr text,
  short_description_hi text,
  description text,
  description_mr text,
  description_hi text,
  dimensions text,
  material text,
  price numeric(12, 2) check (price is null or price >= 0),
  price_label text,
  availability public.availability_status not null default 'made_to_order',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_archived boolean not null default false,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_published_featured
  on public.products (is_published, is_archived, is_featured, sort_order);
create index if not exists idx_products_availability on public.products (availability);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. product_images
-- ----------------------------------------------------------------------------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_images_product_order
  on public.product_images (product_id, sort_order);

-- ----------------------------------------------------------------------------
-- 5. product_variants
-- ----------------------------------------------------------------------------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 120),
  dimensions text,
  price numeric(12, 2) check (price is null or price >= 0),
  availability public.availability_status not null default 'made_to_order',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_variants_product_order
  on public.product_variants (product_id, sort_order);

-- ----------------------------------------------------------------------------
-- 6. enquiries (STRICTLY PRIVATE — admin read/update/delete only)
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  mobile text not null check (char_length(mobile) between 8 and 20),
  email text,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null check (char_length(product_name) between 1 and 180),
  quantity text,
  message text not null check (char_length(message) between 5 and 2000),
  status public.enquiry_status not null default 'new',
  source_page text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_status_created
  on public.enquiries (status, created_at desc);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 7. gallery_images
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  title_mr text,
  title_hi text,
  caption text,
  caption_mr text,
  caption_hi text,
  category text not null default 'General',
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_gallery_published_order
  on public.gallery_images (is_published, sort_order);

create trigger trg_gallery_images_updated_at
  before update on public.gallery_images
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 8. site_settings (single-row CMS configuration)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  business_name text not null,
  business_name_mr text not null,
  contact_person text not null,
  phone_display text not null,
  phone_e164 text not null,
  whatsapp_number text not null,
  email text,
  address text not null,
  address_mr text,
  address_hi text,
  working_hours text,
  google_maps_url text not null,
  google_maps_embed_url text,
  hero_headline text not null,
  hero_headline_mr text,
  hero_headline_hi text,
  hero_tagline_mr text not null,
  business_intro text not null,
  business_intro_mr text,
  business_intro_hi text,
  logo_url text,
  hero_image_url text,
  footer_note text,
  seo_default_title text not null,
  seo_default_description text not null,
  google_site_verification text,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 9. page_content (editable structured blocks)
-- ----------------------------------------------------------------------------
create table if not exists public.page_content (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null,
  section_key text not null,
  heading text,
  body text,
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (page_slug, section_key)
);

create trigger trg_page_content_updated_at
  before update on public.page_content
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 10. translations (database-backed multilingual overrides)
-- ----------------------------------------------------------------------------
create table if not exists public.translations (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('en', 'mr', 'hi')),
  namespace text not null,
  key text not null,
  value text not null,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, namespace, key)
);

create index if not exists idx_translations_locale_ns
  on public.translations (locale, namespace);

create trigger trg_translations_updated_at
  before update on public.translations
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.enquiries enable row level security;
alter table public.gallery_images enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_content enable row level security;
alter table public.translations enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Admins can update profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- categories
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- products
create policy "Public can read published products"
  on public.products for select
  using ((is_published = true and is_archived = false) or public.is_admin());

create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- product_images
create policy "Public can read images of published products"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id
        and p.is_published = true
        and p.is_archived = false
    )
  );

create policy "Admins can manage product images"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- product_variants
create policy "Public can read variants of published products"
  on public.product_variants for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id
        and p.is_published = true
        and p.is_archived = false
    )
  );

create policy "Admins can manage product variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- enquiries (private customer submissions!)
create policy "Anyone can submit an enquiry"
  on public.enquiries for insert
  with check (true);

create policy "Only admins can read enquiries"
  on public.enquiries for select
  using (public.is_admin());

create policy "Only admins can update enquiries"
  on public.enquiries for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete enquiries"
  on public.enquiries for delete
  using (public.is_admin());

-- gallery_images
create policy "Public can read published gallery images"
  on public.gallery_images for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage gallery images"
  on public.gallery_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- site_settings
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- page_content
create policy "Public can read page content"
  on public.page_content for select
  using (true);

create policy "Admins can manage page content"
  on public.page_content for all
  using (public.is_admin())
  with check (public.is_admin());

-- translations
create policy "Public can read translations"
  on public.translations for select
  using (true);

create policy "Admins can manage translations"
  on public.translations for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- Supabase Storage Buckets & Policies
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-media', 'product-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('gallery-media', 'gallery-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('site-media', 'site-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy "Public read access for Trilochan media buckets"
  on storage.objects for select
  using (bucket_id in ('product-media', 'gallery-media', 'site-media'));

create policy "Admins can upload media"
  on storage.objects for insert
  with check (
    bucket_id in ('product-media', 'gallery-media', 'site-media')
    and public.is_admin()
  );

create policy "Admins can update media"
  on storage.objects for update
  using (
    bucket_id in ('product-media', 'gallery-media', 'site-media')
    and public.is_admin()
  );

create policy "Admins can delete media"
  on storage.objects for delete
  using (
    bucket_id in ('product-media', 'gallery-media', 'site-media')
    and public.is_admin()
  );
