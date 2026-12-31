import { z } from "zod";
import { safeOptionalUrlSchema } from "./schemas";

export const visitEnquirySchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name.").max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, "Enter a valid mobile number.")
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15,
      "Mobile number must have 10–15 digits."
    ),
  preferred_date: z.string().trim().max(20).optional().or(z.literal("")),
  preferred_time: z.string().trim().max(60).optional().or(z.literal("")),
  products_to_inspect: z.string().trim().max(300).optional().or(z.literal("")),
  message: z.string().trim().max(1200).optional().or(z.literal("")),
  website: z.string().max(0, "Spam check failed.").optional().or(z.literal("")),
});

export type VisitEnquiryInput = z.infer<typeof visitEnquirySchema>;

export const campaignSchema = z.object({
  name: z.string().trim().min(2, "Campaign name is required.").max(120),
  theme: z.enum(["none", "diwali", "ganesh", "gudi_padwa", "new_year"]).default("none"),
  banner_text: z.string().trim().min(4, "Banner text is required.").max(200),
  banner_text_mr: z.string().trim().max(200).optional().nullable(),
  banner_text_hi: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().max(800).optional().nullable(),
  offer_details: z.string().trim().max(600).optional().nullable(),
  accent_hex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use hex format like #C64B2B.")
    .optional()
    .nullable()
    .or(z.literal("")),
  image_url: safeOptionalUrlSchema,
  start_date: z.string().trim().min(10, "Start date required."),
  end_date: z.string().trim().min(10, "End date required."),
  is_enabled: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export type CampaignInput = z.infer<typeof campaignSchema>;

export const storySchema = z.object({
  category: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(120),
  title_mr: z.string().trim().max(120).optional().nullable(),
  title_hi: z.string().trim().max(120).optional().nullable(),
  caption: z.string().trim().max(400).optional().nullable(),
  caption_mr: z.string().trim().max(400).optional().nullable(),
  caption_hi: z.string().trim().max(400).optional().nullable(),
  media_type: z.enum(["image", "video"]).default("image"),
  media_url: z.string().trim().min(1, "Media URL is required."),
  thumbnail_url: safeOptionalUrlSchema,
  product_slug: z.string().trim().max(140).optional().nullable(),
  duration_sec: z.coerce.number().int().min(3).max(60).default(6),
  start_date: z.string().trim().max(20).optional().nullable(),
  end_date: z.string().trim().max(20).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export type StoryInput = z.infer<typeof storySchema>;

export const videoSchema = z.object({
  category: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(140),
  title_mr: z.string().trim().max(140).optional().nullable(),
  title_hi: z.string().trim().max(140).optional().nullable(),
  description: z.string().trim().max(800).optional().nullable(),
  video_url: z.string().trim().min(1, "Video URL is required."),
  thumbnail_url: safeOptionalUrlSchema,
  caption_url: safeOptionalUrlSchema,
  orientation: z.enum(["horizontal", "vertical"]).default("horizontal"),
  product_slug: z.string().trim().max(140).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export type VideoInput = z.infer<typeof videoSchema>;

export const manufacturingStepSchema = z.object({
  step_number: z.coerce.number().int().min(1).max(50),
  title: z.string().trim().min(2).max(120),
  title_mr: z.string().trim().max(120).optional().nullable(),
  title_hi: z.string().trim().max(120).optional().nullable(),
  body: z.string().trim().min(5).max(800),
  body_mr: z.string().trim().max(800).optional().nullable(),
  body_hi: z.string().trim().max(800).optional().nullable(),
  media_url: safeOptionalUrlSchema,
  media_type: z.enum(["image", "video"]).default("image"),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export type ManufacturingStepInput = z.infer<typeof manufacturingStepSchema>;

export const tourLocationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  name_mr: z.string().trim().max(120).optional().nullable(),
  name_hi: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().max(600).optional().nullable(),
  panorama_url: z.string().trim().min(1, "Panorama image URL is required."),
  is_equirectangular: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export type TourLocationInput = z.infer<typeof tourLocationSchema>;

export const tourHotspotSchema = z.object({
  location_id: z.string().trim().min(1),
  label: z.string().trim().min(2).max(100),
  note: z.string().trim().max(400).optional().nullable(),
  yaw: z.coerce.number().min(-360).max(360).default(0),
  pitch: z.coerce.number().min(-90).max(90).default(0),
  product_slug: z.string().trim().max(140).optional().nullable(),
  target_location_id: z.string().trim().optional().nullable(),
});

export type TourHotspotInput = z.infer<typeof tourHotspotSchema>;

const optionalPositiveNum = z
  .union([z.coerce.number().positive(), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v === undefined || v === "" || v === null ? null : v));

export const product3DHotspotSchema = z.object({
  id: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(320),
  position: z.tuple([z.coerce.number().min(-10).max(10), z.coerce.number().min(-10).max(10), z.coerce.number().min(-10).max(10)]),
});

export const product3DFinishSchema = z.object({
  id: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(60),
  hex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Use hex like #B84933."),
  trimHex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const product3DAssetSchema = z.object({
  product_slug: z.string().trim().min(2).max(140),
  glb_url: safeOptionalUrlSchema,
  usdz_url: safeOptionalUrlSchema,
  thumbnail_url: safeOptionalUrlSchema,
  height_cm: optionalPositiveNum,
  width_cm: optionalPositiveNum,
  depth_cm: optionalPositiveNum,
  diameter_cm: optionalPositiveNum,
  inner_diameter_cm: optionalPositiveNum,
  base_diameter_cm: optionalPositiveNum,
  wall_thickness_cm: optionalPositiveNum,
  seat_height_cm: optionalPositiveNum,
  seat_depth_cm: optionalPositiveNum,
  panel_height_cm: optionalPositiveNum,
  panel_width_cm: optionalPositiveNum,
  weight_kg: optionalPositiveNum,
  display_unit: z.enum(["cm", "mm", "in", "ft"]).default("cm"),
  model_scale: z.coerce.number().positive().max(10).default(1),
  rotation_y_deg: z.coerce.number().min(-360).max(360).default(0),
  camera_pos_json: z
    .object({ x: z.number(), y: z.number(), z: z.number() })
    .optional()
    .nullable(),
  finishes_json: z.array(product3DFinishSchema).max(12).optional().nullable(),
  hotspots_json: z.array(product3DHotspotSchema).max(12).optional().nullable(),
  is_verified_model: z.boolean().default(false),
  is_published: z.boolean().default(true),
  ar_enabled: z.boolean().default(false),
  notes: z.string().trim().max(400).optional().nullable(),
});

export type Product3DAssetInput = z.infer<typeof product3DAssetSchema>;
