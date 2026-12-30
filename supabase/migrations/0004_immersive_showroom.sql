-- ============================================================================
-- Trilochan RCC — Migration 0004: Complete Immersive Digital Showroom
-- Additive, backward-compatible migration preserving all existing tables.
--
-- Adds:
--   1. public.visit_enquiries (private: admin read/update/delete, public insert)
--   2. public.campaigns (festival themes & verified in-store offers)
--   3. public.product_stories (circular story showcase, image/video)
--   4. public.product_videos (vertical & horizontal video gallery)
--   5. public.manufacturing_steps (verified process timeline EN/MR/HI)
--   6. public.tour_locations + public.tour_hotspots (360° virtual shop tour)
--   7. public.product_3d_assets (verified GLB/GLTF/USDZ + dimensions; AR off by default)
--   8. site_settings extensions (Google Review URL, Google Maps listing, structured hours)
--   9. analytics_events expanded event types + device_type
--  10. showroom-media Storage bucket (public read, admin-only write)
-- ============================================================================

-- 1. Visit Enquiries (STRICTLY PRIVATE — NOT a confirmed appointment)
create table if not exists public.visit_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  mobile text not null check (char_length(mobile) between 8 and 20),
  preferred_date date,
  preferred_time text,
  products_to_inspect text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'closed')),
  admin_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_visit_enquiries_status_created
  on public.visit_enquiries (status, created_at desc);

drop trigger if exists trg_visit_enquiries_updated_at on public.visit_enquiries;
create trigger trg_visit_enquiries_updated_at
  before update on public.visit_enquiries
  for each row execute function public.handle_updated_at();

alter table public.visit_enquiries enable row level security;

drop policy if exists "Anyone can submit a visit enquiry" on public.visit_enquiries;
create policy "Anyone can submit a visit enquiry"
  on public.visit_enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins read visit enquiries" on public.visit_enquiries;
create policy "Admins read visit enquiries"
  on public.visit_enquiries for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins update visit enquiries" on public.visit_enquiries;
create policy "Admins update visit enquiries"
  on public.visit_enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins delete visit enquiries" on public.visit_enquiries;
create policy "Admins delete visit enquiries"
  on public.visit_enquiries for delete
  to authenticated
  using (public.is_admin());

-- 2. Festival Themes & Verified In-Store Offers
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  theme text not null default 'none' check (theme in ('none', 'diwali', 'ganesh', 'gudi_padwa', 'new_year')),
  banner_text text not null,
  banner_text_mr text,
  banner_text_hi text,
  message text,
  offer_details text,
  accent_hex text,
  image_url text,
  start_date date not null,
  end_date date not null,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (end_date >= start_date)
);

create index if not exists idx_campaigns_active_dates
  on public.campaigns (is_enabled, start_date, end_date, sort_order);

drop trigger if exists trg_campaigns_updated_at on public.campaigns;
create trigger trg_campaigns_updated_at
  before update on public.campaigns
  for each row execute function public.handle_updated_at();

alter table public.campaigns enable row level security;

drop policy if exists "Public reads active campaigns" on public.campaigns;
create policy "Public reads active campaigns"
  on public.campaigns for select
  to anon, authenticated
  using (is_enabled = true or public.is_admin());

drop policy if exists "Admins manage campaigns" on public.campaigns;
create policy "Admins manage campaigns"
  on public.campaigns for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Product Stories (image & short video stories)
create table if not exists public.product_stories (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'New Arrivals',
  title text not null,
  title_mr text,
  title_hi text,
  caption text,
  caption_mr text,
  caption_hi text,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  media_url text not null,
  thumbnail_url text,
  product_slug text,
  duration_sec integer not null default 6 check (duration_sec between 3 and 60),
  start_date date,
  end_date date,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_stories_pub_order
  on public.product_stories (is_published, sort_order);

drop trigger if exists trg_product_stories_updated_at on public.product_stories;
create trigger trg_product_stories_updated_at
  before update on public.product_stories
  for each row execute function public.handle_updated_at();

alter table public.product_stories enable row level security;

drop policy if exists "Public reads published stories" on public.product_stories;
create policy "Public reads published stories"
  on public.product_stories for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage stories" on public.product_stories;
create policy "Admins manage stories"
  on public.product_stories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Product Videos Gallery
create table if not exists public.product_videos (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Product Demo',
  title text not null,
  title_mr text,
  title_hi text,
  description text,
  video_url text not null,
  thumbnail_url text,
  caption_url text,
  orientation text not null default 'horizontal' check (orientation in ('horizontal', 'vertical')),
  product_slug text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_product_videos_updated_at on public.product_videos;
create trigger trg_product_videos_updated_at
  before update on public.product_videos
  for each row execute function public.handle_updated_at();

alter table public.product_videos enable row level security;

drop policy if exists "Public reads published videos" on public.product_videos;
create policy "Public reads published videos"
  on public.product_videos for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage videos" on public.product_videos;
create policy "Admins manage videos"
  on public.product_videos for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Manufacturing Showcase (owner-managed verified steps only)
create table if not exists public.manufacturing_steps (
  id uuid primary key default gen_random_uuid(),
  step_number integer not null check (step_number > 0),
  title text not null,
  title_mr text,
  title_hi text,
  body text not null,
  body_mr text,
  body_hi text,
  media_url text,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_manufacturing_steps_updated_at on public.manufacturing_steps;
create trigger trg_manufacturing_steps_updated_at
  before update on public.manufacturing_steps
  for each row execute function public.handle_updated_at();

alter table public.manufacturing_steps enable row level security;

drop policy if exists "Public reads manufacturing steps" on public.manufacturing_steps;
create policy "Public reads manufacturing steps"
  on public.manufacturing_steps for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage manufacturing steps" on public.manufacturing_steps;
create policy "Admins manage manufacturing steps"
  on public.manufacturing_steps for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. 360° Virtual Shop Tour (locations + interactive hotspots)
create table if not exists public.tour_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_mr text,
  name_hi text,
  description text,
  panorama_url text not null,
  is_equirectangular boolean not null default true,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tour_hotspots (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.tour_locations (id) on delete cascade,
  label text not null,
  note text,
  yaw numeric(7, 2) not null default 0,
  pitch numeric(7, 2) not null default 0,
  product_slug text,
  target_location_id uuid references public.tour_locations (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_tour_locations_updated_at on public.tour_locations;
create trigger trg_tour_locations_updated_at
  before update on public.tour_locations
  for each row execute function public.handle_updated_at();

alter table public.tour_locations enable row level security;
alter table public.tour_hotspots enable row level security;

drop policy if exists "Public reads tour locations" on public.tour_locations;
create policy "Public reads tour locations"
  on public.tour_locations for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage tour locations" on public.tour_locations;
create policy "Admins manage tour locations"
  on public.tour_locations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public reads tour hotspots" on public.tour_hotspots;
create policy "Public reads tour hotspots"
  on public.tour_hotspots for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.tour_locations l
      where l.id = location_id and l.is_published = true
    )
  );

drop policy if exists "Admins manage tour hotspots" on public.tour_hotspots;
create policy "Admins manage tour hotspots"
  on public.tour_hotspots for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Product 3D / AR Assets & Verified Physical Dimensions
create table if not exists public.product_3d_assets (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null unique,
  glb_url text,
  usdz_url text,
  thumbnail_url text,
  height_cm numeric(8, 2) check (height_cm is null or height_cm > 0),
  width_cm numeric(8, 2) check (width_cm is null or width_cm > 0),
  depth_cm numeric(8, 2) check (depth_cm is null or depth_cm > 0),
  diameter_cm numeric(8, 2) check (diameter_cm is null or diameter_cm > 0),
  weight_kg numeric(8, 2) check (weight_kg is null or weight_kg > 0),
  ar_enabled boolean not null default false,
  notes text,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_product_3d_assets_updated_at on public.product_3d_assets;
create trigger trg_product_3d_assets_updated_at
  before update on public.product_3d_assets
  for each row execute function public.handle_updated_at();

alter table public.product_3d_assets enable row level security;

drop policy if exists "Public reads 3d assets" on public.product_3d_assets;
create policy "Public reads 3d assets"
  on public.product_3d_assets for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins manage 3d assets" on public.product_3d_assets;
create policy "Admins manage 3d assets"
  on public.product_3d_assets for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Extend site_settings (Google Review link & structured hours — null until owner configures)
alter table public.site_settings
  add column if not exists google_review_url text,
  add column if not exists google_business_url text,
  add column if not exists shop_hours_json jsonb;

-- 9. Extend analytics_events with rich privacy-conscious event types & device category
alter table public.analytics_events
  add column if not exists device_type text check (device_type is null or device_type in ('mobile', 'tablet', 'desktop'));

alter table public.analytics_events
  drop constraint if exists analytics_events_event_type_check;

alter table public.analytics_events
  add constraint analytics_events_event_type_check
  check (
    event_type in (
      'page_view',
      'product_view',
      'category_view',
      'virtual_tour_view',
      'showroom_3d_view',
      'ar_launch',
      'story_view',
      'video_play',
      'call_click',
      'whatsapp_click',
      'directions_click',
      'visit_enquiry',
      'product_enquiry',
      'garden_studio_use',
      'estimator_use'
    )
  );

-- 10. Storage Bucket for showroom media (3D GLB/GLTF/USDZ, panoramas, stories, videos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'showroom-media',
  'showroom-media',
  true,
  26214400,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'video/mp4',
    'video/webm',
    'model/gltf-binary',
    'model/gltf+json',
    'model/vnd.usdz+zip',
    'application/octet-stream'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Public read showroom media" on storage.objects;
create policy "Public read showroom media"
  on storage.objects for select
  using (bucket_id = 'showroom-media');

drop policy if exists "Admins insert showroom media" on storage.objects;
create policy "Admins insert showroom media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'showroom-media' and public.is_admin());

drop policy if exists "Admins update showroom media" on storage.objects;
create policy "Admins update showroom media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'showroom-media' and public.is_admin())
  with check (bucket_id = 'showroom-media' and public.is_admin());

drop policy if exists "Admins delete showroom media" on storage.objects;
create policy "Admins delete showroom media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'showroom-media' and public.is_admin());
