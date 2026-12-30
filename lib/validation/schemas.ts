import { z } from "zod";
import { sanitizeSafeUrl } from "@/lib/security";

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    return val;
  })
  .refine(
    (val) => val === null || sanitizeSafeUrl(val, true) !== null,
    "Must be a valid https://, http://, or relative / path."
  );

export const availabilitySchema = z.enum([
  "in_stock",
  "made_to_order",
  "out_of_stock",
]);

export const enquiryStatusSchema = z.enum(["new", "contacted", "resolved"]);
export const enquiryTypeSchema = z.enum([
  "general",
  "bulk",
  "estimator",
  "quotation_basket",
]);
export const trackingStatusSchema = z.enum([
  "enquiry_received",
  "under_review",
  "quotation_prepared",
  "awaiting_confirmation",
  "production_in_progress",
  "ready_for_dispatch",
  "dispatched",
  "completed",
]);
export const projectCategorySchema = z.enum([
  "residential",
  "commercial",
  "industrial",
  "compound_wall",
  "custom_rcc",
]);
export const quotationStatusSchema = z.enum([
  "draft",
  "sent",
  "approved",
  "rejected",
  "expired",
]);
export const localeSchema = z.enum(["en", "mr", "hi"]);

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(120, "Slug is too long.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens only."
  );

export const enquirySchema = z.object({
  enquiry_type: enquiryTypeSchema.optional(),
  customer_type: z.string().trim().max(80).optional().or(z.literal("")),
  company_name: z.string().trim().max(140).optional().or(z.literal("")),
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name must be under 120 characters."),
  mobile: z
    .string()
    .trim()
    .regex(
      /^[0-9+\-\s()]{8,20}$/,
      "Please enter a valid mobile number (10–15 digits)."
    )
    .refine(
      (val) => val.replace(/\D/g, "").length >= 10 && val.replace(/\D/g, "").length <= 15,
      "Mobile number must contain between 10 and 15 digits."
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160)
    .optional()
    .or(z.literal("")),
  product_id: z.string().trim().optional().nullable(),
  product_name: z
    .string()
    .trim()
    .min(1, "Please enter the product you need.")
    .max(240),
  quantity: z.string().trim().max(120).optional().or(z.literal("")),
  project_location: z.string().trim().max(200).optional().or(z.literal("")),
  delivery_preference: z.string().trim().max(120).optional().or(z.literal("")),
  expected_delivery_date: z.string().trim().max(60).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please share a short message (at least 5 characters).")
    .max(2500, "Message must be under 2500 characters."),
  source_page: z.string().trim().max(200).optional(),
  website: z.string().max(0, "Spam check failed.").optional().or(z.literal("")),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(120),
  name_mr: z.string().trim().max(120).optional().nullable(),
  name_hi: z.string().trim().max(120).optional().nullable(),
  slug: slugSchema,
  description: z.string().trim().max(600).optional().nullable(),
  description_mr: z.string().trim().max(600).optional().nullable(),
  description_hi: z.string().trim().max(600).optional().nullable(),
  image_url: safeOptionalUrlSchema,
  image_alt: z.string().trim().max(200).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
  is_placeholder: z.boolean().default(false),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const productVariantInputSchema = z.object({
  label: z.string().trim().min(1, "Variant label is required.").max(120),
  dimensions: z.string().trim().max(160).optional().nullable(),
  price: z
    .union([z.coerce.number().min(0).max(99999999), z.literal(""), z.null()])
    .transform((v) => (v === "" || v === null ? null : v)),
  availability: availabilitySchema.default("made_to_order"),
});

export const productImageInputSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .refine((v) => sanitizeSafeUrl(v, true) !== null, "Invalid image URL."),
  alt_text: z.string().trim().max(200).optional().nullable(),
  is_primary: z.boolean().default(false),
});

export const productSchema = z.object({
  category_id: z.string().trim().optional().nullable(),
  slug: slugSchema,
  name: z.string().trim().min(2, "Product name is required.").max(160),
  name_mr: z.string().trim().max(160).optional().nullable(),
  name_hi: z.string().trim().max(160).optional().nullable(),
  short_description: z.string().trim().max(320).optional().nullable(),
  short_description_mr: z.string().trim().max(320).optional().nullable(),
  short_description_hi: z.string().trim().max(320).optional().nullable(),
  description: z.string().trim().max(4000).optional().nullable(),
  description_mr: z.string().trim().max(4000).optional().nullable(),
  description_hi: z.string().trim().max(4000).optional().nullable(),
  dimensions: z.string().trim().max(200).optional().nullable(),
  material: z.string().trim().max(200).optional().nullable(),
  price: z
    .union([z.coerce.number().min(0).max(99999999), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === undefined || v === "" || v === null ? null : v)),
  price_label: z.string().trim().max(80).optional().nullable(),
  availability: availabilitySchema.default("made_to_order"),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  is_archived: z.boolean().default(false),
  is_placeholder: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  seo_title: z.string().trim().max(120).optional().nullable(),
  seo_description: z.string().trim().max(220).optional().nullable(),
  images: z.array(productImageInputSchema).default([]),
  variants: z.array(productVariantInputSchema).default([]),
});

export type ProductInput = z.infer<typeof productSchema>;

export const galleryImageSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(160),
  title_mr: z.string().trim().max(160).optional().nullable(),
  title_hi: z.string().trim().max(160).optional().nullable(),
  caption: z.string().trim().max(500).optional().nullable(),
  caption_mr: z.string().trim().max(500).optional().nullable(),
  caption_hi: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().min(1).max(80).default("General"),
  url: z
    .string()
    .trim()
    .min(1, "Image URL is required.")
    .refine((v) => sanitizeSafeUrl(v, true) !== null, "Invalid image URL."),
  alt_text: z.string().trim().max(200).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_published: z.boolean().default(true),
  is_placeholder: z.boolean().default(false),
});

export type GalleryImageInput = z.infer<typeof galleryImageSchema>;

export const siteSettingsSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  business_name_mr: z.string().trim().min(2).max(120),
  contact_person: z.string().trim().min(2).max(120),
  phone_display: z.string().trim().min(6).max(30),
  phone_e164: z.string().trim().min(8).max(20),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^[0-9]{10,15}$/, "Use international digits only, e.g. 919503920884."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .optional()
    .nullable()
    .or(z.literal("")),
  address: z.string().trim().min(4).max(300),
  address_mr: z.string().trim().max(300).optional().nullable(),
  address_hi: z.string().trim().max(300).optional().nullable(),
  working_hours: z.string().trim().max(200).optional().nullable(),
  google_maps_url: z
    .string()
    .trim()
    .refine((v) => sanitizeSafeUrl(v, false) !== null, "Must be a valid http(s) URL."),
  google_maps_embed_url: safeOptionalUrlSchema,
  hero_headline: z.string().trim().min(4).max(180),
  hero_headline_mr: z.string().trim().max(180).optional().nullable(),
  hero_headline_hi: z.string().trim().max(180).optional().nullable(),
  hero_tagline_mr: z.string().trim().min(2).max(200),
  business_intro: z.string().trim().min(10).max(1200),
  business_intro_mr: z.string().trim().max(1200).optional().nullable(),
  business_intro_hi: z.string().trim().max(1200).optional().nullable(),
  logo_url: safeOptionalUrlSchema,
  hero_image_url: safeOptionalUrlSchema,
  footer_note: z.string().trim().max(300).optional().nullable(),
  seo_default_title: z.string().trim().min(4).max(120),
  seo_default_description: z.string().trim().min(10).max(220),
  google_site_verification: z.string().trim().max(120).optional().nullable(),
  social_links: z
    .object({
      instagram: safeOptionalUrlSchema,
      facebook: safeOptionalUrlSchema,
      youtube: safeOptionalUrlSchema,
      linkedin: safeOptionalUrlSchema,
    })
    .optional(),
  google_review_url: safeOptionalUrlSchema,
  google_business_url: safeOptionalUrlSchema,
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

export const estimatorSettingsSchema = z.object({
  default_panel_width_ft: z
    .union([z.coerce.number().positive().max(50), z.literal(""), z.null()])
    .transform((v) => (v === "" || v === null ? null : v)),
  default_panel_height_ft: z
    .union([z.coerce.number().positive().max(30), z.literal(""), z.null()])
    .transform((v) => (v === "" || v === null ? null : v)),
  rate_per_section_inr: z
    .union([z.coerce.number().min(0).max(1000000), z.literal(""), z.null()])
    .transform((v) => (v === "" || v === null ? null : v)),
  rate_label: z.string().trim().max(120).optional().nullable(),
  disclaimer_text: z.string().trim().min(10).max(600),
  disclaimer_text_mr: z.string().trim().max(600).optional().nullable(),
  disclaimer_text_hi: z.string().trim().max(600).optional().nullable(),
});

export type EstimatorSettingsInput = z.infer<typeof estimatorSettingsSchema>;

export const analyticsEventSchema = z.object({
  event_type: z.enum([
    "page_view",
    "product_view",
    "category_view",
    "virtual_tour_view",
    "showroom_3d_view",
    "ar_launch",
    "story_view",
    "video_play",
    "call_click",
    "whatsapp_click",
    "directions_click",
    "visit_enquiry",
    "product_enquiry",
    "garden_studio_use",
    "estimator_use",
  ]),
  path: z.string().trim().min(1).max(200),
  label: z.string().trim().max(160).optional().nullable(),
  device_type: z.enum(["mobile", "tablet", "desktop"]).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2, "Project title is required.").max(160),
  title_mr: z.string().trim().max(160).optional().nullable(),
  title_hi: z.string().trim().max(160).optional().nullable(),
  category: projectCategorySchema,
  description: z.string().trim().max(1500).optional().nullable(),
  description_mr: z.string().trim().max(1500).optional().nullable(),
  description_hi: z.string().trim().max(1500).optional().nullable(),
  location: z.string().trim().max(160).optional().nullable(),
  products_used: z.string().trim().max(300).optional().nullable(),
  image_url: z
    .string()
    .trim()
    .min(1, "Project image is required.")
    .refine((v) => sanitizeSafeUrl(v, true) !== null, "Invalid image URL."),
  image_alt: z.string().trim().max(200).optional().nullable(),
  before_image_url: safeOptionalUrlSchema,
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const quotationItemSchema = z.object({
  product_name: z.string().trim().min(1, "Product name is required.").max(180),
  variant_label: z.string().trim().max(120).optional().nullable(),
  quantity: z.string().trim().min(1, "Quantity is required.").max(80),
  unit_rate: z
    .union([z.coerce.number().min(0).max(99999999), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === undefined || v === "" || v === null ? null : v)),
  notes: z.string().trim().max(200).optional().nullable(),
});

export const quotationSchema = z.object({
  enquiry_id: z.string().trim().optional().nullable(),
  enquiry_reference: z.string().trim().max(60).optional().nullable(),
  customer_name: z.string().trim().min(2, "Customer name is required.").max(140),
  customer_phone: z.string().trim().min(8, "Enter a valid phone number.").max(25),
  customer_email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .optional()
    .nullable()
    .or(z.literal("")),
  project_location: z.string().trim().max(200).optional().nullable(),
  items: z.array(quotationItemSchema).min(1, "Add at least one product line."),
  notes: z.string().trim().max(1500).optional().nullable(),
  validity_note: z.string().trim().max(240).optional().nullable(),
  total_indicative: z
    .union([z.coerce.number().min(0).max(999999999), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === undefined || v === "" || v === null ? null : v)),
  status: quotationStatusSchema.default("draft"),
});

export type QuotationInput = z.infer<typeof quotationSchema>;

export const stockMovementTypeSchema = z.enum([
  "received",
  "issued",
  "damaged",
  "reserved",
  "released",
  "adjustment",
]);

export const inventorySchema = z.object({
  product_id: z.string().trim().optional().nullable(),
  sku: z.string().trim().min(2, "SKU is required.").max(64),
  item_name: z.string().trim().min(2, "Item name is required.").max(160),
  variant_label: z.string().trim().max(120).optional().nullable(),
  available_qty: z.coerce.number().int().min(0).max(1000000).default(0),
  reserved_qty: z.coerce.number().int().min(0).max(1000000).default(0),
  reorder_threshold: z.coerce.number().int().min(0).max(1000000).default(5),
  is_made_to_order: z.boolean().default(true),
  unit_label: z.string().trim().min(1).max(24).default("pcs"),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type InventoryInput = z.infer<typeof inventorySchema>;

export const stockAdjustmentSchema = z.object({
  inventory_id: z.string().trim().min(1),
  movement_type: stockMovementTypeSchema,
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1.").max(1000000),
  reason: z.string().trim().max(300).optional().nullable(),
});

export const customerSegmentSchema = z.enum([
  "homeowner",
  "contractor",
  "builder",
  "society",
  "industrial",
  "landscaper",
  "other",
]);

export const customerSchema = z.object({
  full_name: z.string().trim().min(2, "Customer name is required.").max(140),
  company_name: z.string().trim().max(140).optional().nullable(),
  phone: z.string().trim().min(8, "Enter a valid phone number.").max(25),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .optional()
    .nullable()
    .or(z.literal("")),
  segment: customerSegmentSchema.default("homeowner"),
  location: z.string().trim().max(200).optional().nullable(),
  notes: z.string().trim().max(1500).optional().nullable(),
  next_follow_up_date: z.string().trim().max(20).optional().nullable(),
});

export type CustomerInput = z.infer<typeof customerSchema>;

export const orderStatusSchema = z.enum([
  "confirmed",
  "in_production",
  "ready_for_dispatch",
  "dispatched",
  "completed",
  "cancelled",
]);

export const paymentStatusSchema = z.enum(["unpaid", "partial", "paid", "refunded"]);

export const orderSchema = z.object({
  quotation_id: z.string().trim().optional().nullable(),
  customer_id: z.string().trim().optional().nullable(),
  customer_name: z.string().trim().min(2, "Customer name is required.").max(140),
  customer_phone: z.string().trim().min(8, "Enter a valid phone number.").max(25),
  customer_email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .optional()
    .nullable()
    .or(z.literal("")),
  project_location: z.string().trim().max(200).optional().nullable(),
  items: z.array(quotationItemSchema).min(1, "Add at least one item."),
  subtotal: z.coerce.number().min(0).max(999999999).default(0),
  discount_amount: z.coerce.number().min(0).max(999999999).default(0),
  transport_charge: z.coerce.number().min(0).max(999999999).default(0),
  tax_amount: z.coerce.number().min(0).max(999999999).default(0),
  paid_amount: z.coerce.number().min(0).max(999999999).default(0),
  payment_status: paymentStatusSchema.default("unpaid"),
  order_status: orderStatusSchema.default("confirmed"),
  delivery_info: z.string().trim().max(400).optional().nullable(),
  internal_notes: z.string().trim().max(1500).optional().nullable(),
});

export type OrderInput = z.infer<typeof orderSchema>;

export const invoiceSchema = z.object({
  order_id: z.string().trim().optional().nullable(),
  customer_name: z.string().trim().min(2).max(140),
  customer_phone: z.string().trim().min(8).max(25),
  business_gstin: z.string().trim().max(24).optional().nullable(),
  customer_gstin: z.string().trim().max(24).optional().nullable(),
  tax_label: z.string().trim().max(60).optional().nullable(),
  subtotal: z.coerce.number().min(0).max(999999999),
  discount_amount: z.coerce.number().min(0).max(999999999).default(0),
  transport_charge: z.coerce.number().min(0).max(999999999).default(0),
  tax_amount: z.coerce.number().min(0).max(999999999).default(0),
  payment_details: z.string().trim().max(400).optional().nullable(),
  terms: z.string().trim().max(800).optional().nullable(),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
