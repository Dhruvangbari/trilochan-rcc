-- ============================================================================
-- Trilochan RCC — Migration 0005: Hyper-Realistic 3D Product Configurator
-- Purely additive extension of public.product_3d_assets.
-- ============================================================================

alter table public.product_3d_assets
  add column if not exists inner_diameter_cm numeric(8, 2) check (inner_diameter_cm is null or inner_diameter_cm > 0),
  add column if not exists base_diameter_cm numeric(8, 2) check (base_diameter_cm is null or base_diameter_cm > 0),
  add column if not exists wall_thickness_cm numeric(8, 2) check (wall_thickness_cm is null or wall_thickness_cm > 0),
  add column if not exists seat_height_cm numeric(8, 2) check (seat_height_cm is null or seat_height_cm > 0),
  add column if not exists seat_depth_cm numeric(8, 2) check (seat_depth_cm is null or seat_depth_cm > 0),
  add column if not exists panel_height_cm numeric(8, 2) check (panel_height_cm is null or panel_height_cm > 0),
  add column if not exists panel_width_cm numeric(8, 2) check (panel_width_cm is null or panel_width_cm > 0),
  add column if not exists display_unit text not null default 'cm' check (display_unit in ('cm', 'mm', 'in', 'ft')),
  add column if not exists model_scale numeric(6, 3) not null default 1.0 check (model_scale > 0 and model_scale <= 10),
  add column if not exists rotation_y_deg numeric(6, 2) not null default 0,
  add column if not exists camera_pos_json jsonb,
  add column if not exists finishes_json jsonb,
  add column if not exists hotspots_json jsonb,
  add column if not exists is_verified_model boolean not null default false,
  add column if not exists is_published boolean not null default true;

comment on column public.product_3d_assets.is_verified_model is
  'True only when the owner verifies the uploaded GLB/GLTF model matches real physical dimensions.';
