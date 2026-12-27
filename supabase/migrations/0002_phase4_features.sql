-- ============================================================================
-- Trilochan RCC — Phase 4 Additive Schema Migration
-- Preserves all existing Phase 1–3 tables and RLS policies.
-- Adds:
--   1. Bulk order & private admin notes columns on public.enquiries
--   2. public.estimator_settings (single-row admin-editable defaults)
--   3. public.analytics_events (privacy-friendly first-party event counters)
-- ============================================================================

-- 1. Extend enquiries for bulk orders & private admin follow-up notes
alter table public.enquiries
  add column if not exists enquiry_type text not null default 'general' check (enquiry_type in ('general', 'bulk')),
  add column if not exists customer_type text,
  add column if not exists company_name text,
  add column if not exists project_location text,
  add column if not exists expected_delivery_date text,
  add column if not exists admin_notes text;

create index if not exists idx_enquiries_type_created
  on public.enquiries (enquiry_type, created_at desc);

-- 2. Single-row estimator settings (admin-configurable rates & panel dimensions)
create table if not exists public.estimator_settings (
  id text primary key default 'default' check (id = 'default'),
  default_panel_width_ft numeric(8, 2) check (default_panel_width_ft is null or default_panel_width_ft > 0),
  default_panel_height_ft numeric(8, 2) check (default_panel_height_ft is null or default_panel_height_ft > 0),
  rate_per_section_inr numeric(12, 2) check (rate_per_section_inr is null or rate_per_section_inr >= 0),
  rate_label text,
  disclaimer_text text not null default 'Actual quantities, structural requirements, foundations, installation charges and final pricing require a site assessment. This tool provides rough planning estimates only.',
  disclaimer_text_mr text,
  disclaimer_text_hi text,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_estimator_settings_updated_at on public.estimator_settings;
create trigger trg_estimator_settings_updated_at
  before update on public.estimator_settings
  for each row execute function public.handle_updated_at();

alter table public.estimator_settings enable row level security;

create policy "Public can read estimator settings"
  on public.estimator_settings for select
  using (true);

create policy "Admins can manage estimator settings"
  on public.estimator_settings for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.estimator_settings (id)
values ('default')
on conflict (id) do nothing;

-- 3. Privacy-friendly first-party analytics (no cookies, no IP/PII stored)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'product_view', 'whatsapp_click', 'estimator_use')),
  path text not null,
  label text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_analytics_events_type_created
  on public.analytics_events (event_type, created_at desc);

alter table public.analytics_events enable row level security;

create policy "Anyone can record anonymous analytics event"
  on public.analytics_events for insert
  with check (true);

create policy "Only admins can read analytics events"
  on public.analytics_events for select
  using (public.is_admin());
