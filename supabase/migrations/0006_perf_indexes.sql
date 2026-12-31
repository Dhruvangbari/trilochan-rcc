-- ============================================================================
-- Trilochan RCC — Migration 0006: Performance Indexes for Public Showroom Reads
-- Adds missing composite indexes on published/ordered public tables.
-- ============================================================================

create index if not exists idx_product_videos_pub_order
  on public.product_videos (is_published, sort_order);

create index if not exists idx_tour_locations_pub_order
  on public.tour_locations (is_published, sort_order);

create index if not exists idx_manufacturing_steps_pub_order
  on public.manufacturing_steps (is_published, sort_order);
