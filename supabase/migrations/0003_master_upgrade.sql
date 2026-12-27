-- ============================================================================
-- Trilochan RCC — Migration 0003: Master Upgrade
-- Adds:
--   1. Enquiry reference codes, tracking_status, and delivery_preference
--   2. Completed Projects showcase table (RLS: public read published, admin write)
--   3. Quotations table (RLS: admin only)
--   4. Serviceable PIN codes JSONB column on site_settings
--   5. Safe tracking lookup RPC (returns ONLY non-PII status fields)
-- ============================================================================

-- 1. Extend enquiries table for tracking & richer quote requests
alter table public.enquiries
  add column if not exists reference_code text unique,
  add column if not exists tracking_status text not null default 'enquiry_received',
  add column if not exists delivery_preference text;

alter table public.enquiries
  drop constraint if exists enquiries_enquiry_type_check;

alter table public.enquiries
  add constraint enquiries_enquiry_type_check
  check (enquiry_type in ('general', 'bulk', 'estimator', 'quotation_basket'));

alter table public.enquiries
  drop constraint if exists enquiries_tracking_status_check;

alter table public.enquiries
  add constraint enquiries_tracking_status_check
  check (
    tracking_status in (
      'enquiry_received',
      'under_review',
      'quotation_prepared',
      'awaiting_confirmation',
      'production_in_progress',
      'ready_for_dispatch',
      'dispatched',
      'completed'
    )
  );

create index if not exists idx_enquiries_reference_code on public.enquiries (reference_code);

-- 2. Serviceable PIN codes (empty by default; owner configures verified areas only)
alter table public.site_settings
  add column if not exists serviceable_pincodes jsonb not null default '[]'::jsonb;

-- 3. Completed Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_mr text,
  title_hi text,
  category text not null check (
    category in ('residential', 'commercial', 'industrial', 'compound_wall', 'custom_rcc')
  ),
  description text,
  description_mr text,
  description_hi text,
  location text,
  products_used text,
  image_url text not null,
  image_alt text,
  before_image_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_projects_category on public.projects (category);
create index if not exists idx_projects_published on public.projects (is_published, sort_order);

-- 4. Quotations table (private: admins only)
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique,
  enquiry_id uuid references public.enquiries (id) on delete set null,
  enquiry_reference text,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  project_location text,
  items jsonb not null default '[]'::jsonb,
  notes text,
  validity_note text,
  total_indicative numeric(12, 2),
  status text not null default 'draft' check (
    status in ('draft', 'sent', 'approved', 'rejected', 'expired')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quotations enable row level security;

drop policy if exists "Admins manage quotations" on public.quotations;
create policy "Admins manage quotations"
  on public.quotations for all
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_quotations_status on public.quotations (status, created_at desc);

-- 5. Privacy-safe tracking lookup function (NO customer PII returned)
create or replace function public.track_enquiry_status(p_ref text)
returns table (
  reference_code text,
  enquiry_type text,
  tracking_status text,
  product_name text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    e.reference_code,
    e.enquiry_type,
    e.tracking_status,
    e.product_name,
    e.created_at,
    e.updated_at
  from public.enquiries e
  where upper(e.reference_code) = upper(trim(p_ref))
  limit 1;
$$;

revoke all on function public.track_enquiry_status(text) from public;
grant execute on function public.track_enquiry_status(text) to anon, authenticated;
