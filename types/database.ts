/**
 * Shared TypeScript domain types mirroring Supabase PostgreSQL schema
 * (0001_initial_schema.sql + 0002_phase4_features.sql).
 */

export type Locale = "en" | "mr" | "hi";
export type UserRole = "admin" | "viewer";
export type AvailabilityStatus = "in_stock" | "made_to_order" | "out_of_stock";
export type EnquiryStatus = "new" | "contacted" | "resolved";
export type EnquiryType = "general" | "bulk" | "estimator" | "quotation_basket";
export type TrackingStatus =
  | "enquiry_received"
  | "under_review"
  | "quotation_prepared"
  | "awaiting_confirmation"
  | "production_in_progress"
  | "ready_for_dispatch"
  | "dispatched"
  | "completed";
export type ProjectCategory =
  | "residential"
  | "commercial"
  | "industrial"
  | "compound_wall"
  | "custom_rcc";
export type QuotationStatus =
  | "draft"
  | "sent"
  | "approved"
  | "rejected"
  | "expired";

export interface ServiceablePincode {
  pincode: string;
  area: string;
  estimated_note?: string | null;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  title_mr: string | null;
  title_hi: string | null;
  category: ProjectCategory;
  description: string | null;
  description_mr: string | null;
  description_hi: string | null;
  location: string | null;
  products_used: string | null;
  image_url: string;
  image_alt: string | null;
  before_image_url: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface QuotationItem {
  product_name: string;
  variant_label?: string | null;
  quantity: string;
  unit_rate?: number | null;
  notes?: string | null;
}

export interface Quotation {
  id: string;
  quote_number: string;
  enquiry_id: string | null;
  enquiry_reference: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  project_location: string | null;
  items: QuotationItem[];
  notes: string | null;
  validity_note: string | null;
  total_indicative: number | null;
  status: QuotationStatus;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  name_mr: string | null;
  name_hi: string | null;
  description: string | null;
  description_mr: string | null;
  description_hi: string | null;
  image_url: string | null;
  image_alt: string | null;
  sort_order: number;
  is_active: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string;
  dimensions: string | null;
  price: number | null;
  availability: AvailabilityStatus;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  name_mr: string | null;
  name_hi: string | null;
  short_description: string | null;
  short_description_mr: string | null;
  short_description_hi: string | null;
  description: string | null;
  description_mr: string | null;
  description_hi: string | null;
  dimensions: string | null;
  material: string | null;
  price: number | null;
  price_label: string | null;
  availability: AvailabilityStatus;
  is_featured: boolean;
  is_published: boolean;
  is_archived: boolean;
  is_placeholder: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface Enquiry {
  id: string;
  reference_code: string | null;
  enquiry_type: EnquiryType;
  customer_type: string | null;
  company_name: string | null;
  full_name: string;
  mobile: string;
  email: string | null;
  product_id: string | null;
  product_name: string;
  quantity: string | null;
  project_location: string | null;
  delivery_preference: string | null;
  expected_delivery_date: string | null;
  message: string;
  admin_notes: string | null;
  status: EnquiryStatus;
  tracking_status: TrackingStatus;
  source_page: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  title_mr: string | null;
  title_hi: string | null;
  caption: string | null;
  caption_mr: string | null;
  caption_hi: string | null;
  category: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_published: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  linkedin?: string;
}

export interface SiteSettings {
  id: string;
  business_name: string;
  business_name_mr: string;
  contact_person: string;
  phone_display: string;
  phone_e164: string;
  whatsapp_number: string;
  email: string | null;
  address: string;
  address_mr: string | null;
  address_hi: string | null;
  working_hours: string | null;
  google_maps_url: string;
  google_maps_embed_url: string | null;
  hero_headline: string;
  hero_headline_mr: string | null;
  hero_headline_hi: string | null;
  hero_tagline_mr: string;
  business_intro: string;
  business_intro_mr: string | null;
  business_intro_hi: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  footer_note: string | null;
  seo_default_title: string;
  seo_default_description: string;
  google_site_verification: string | null;
  social_links: SocialLinks;
  serviceable_pincodes?: ServiceablePincode[];
  updated_at: string;
}

export interface EstimatorSettings {
  id: string;
  default_panel_width_ft: number | null;
  default_panel_height_ft: number | null;
  rate_per_section_inr: number | null;
  rate_label: string | null;
  disclaimer_text: string;
  disclaimer_text_mr: string | null;
  disclaimer_text_hi: string | null;
  updated_at: string;
}

export interface AnalyticsSummary {
  totalPageViews: number;
  totalProductViews: number;
  totalWhatsAppClicks: number;
  totalEstimatorUses: number;
  topProducts: Array<{ label: string; count: number }>;
}

export interface DashboardSummary {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  archivedProducts: number;
  totalCategories: number;
  newEnquiries: number;
  bulkEnquiries: number;
  totalEnquiries: number;
  pendingQuotations: number;
  totalProjects: number;
  availability: {
    in_stock: number;
    made_to_order: number;
    out_of_stock: number;
  };
  recentEnquiries: Enquiry[];
  analytics: AnalyticsSummary;
}

export interface TranslationRecord {
  id: string;
  locale: Locale;
  namespace: string;
  key: string;
  value: string;
  updated_at: string;
}

export type DataSourceMode = "supabase" | "demo";

export type StockMovementType =
  | "received"
  | "issued"
  | "damaged"
  | "reserved"
  | "released"
  | "adjustment";

export interface InventoryItem {
  id: string;
  product_id: string | null;
  sku: string;
  item_name: string;
  variant_label: string | null;
  available_qty: number;
  reserved_qty: number;
  reorder_threshold: number;
  is_made_to_order: boolean;
  unit_label: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  inventory_id: string;
  movement_type: StockMovementType;
  quantity: number;
  previous_available: number;
  new_available: number;
  reason: string | null;
  created_by: string | null;
  created_at: string;
}

export type CustomerSegment =
  | "homeowner"
  | "contractor"
  | "builder"
  | "society"
  | "industrial"
  | "landscaper"
  | "other";

export interface CustomerProfile {
  id: string;
  full_name: string;
  company_name: string | null;
  phone: string;
  email: string | null;
  segment: CustomerSegment;
  location: string | null;
  notes: string | null;
  next_follow_up_date: string | null;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded";
export type OrderStatus =
  | "confirmed"
  | "in_production"
  | "ready_for_dispatch"
  | "dispatched"
  | "completed"
  | "cancelled";

export interface OrderRecord {
  id: string;
  order_number: string;
  quotation_id: string | null;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  project_location: string | null;
  items: QuotationItem[];
  subtotal: number;
  discount_amount: number;
  transport_charge: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  delivery_info: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceRecord {
  id: string;
  invoice_number: string;
  order_id: string | null;
  customer_name: string;
  customer_phone: string;
  business_gstin: string | null;
  customer_gstin: string | null;
  tax_label: string | null;
  subtotal: number;
  discount_amount: number;
  transport_charge: number;
  tax_amount: number;
  final_amount: number;
  payment_details: string | null;
  terms: string | null;
  issued_at: string;
  created_at: string;
}

export interface BusinessAnalyticsReport {
  totalEnquiries: number;
  totalQuotations: number;
  quotedTotalAmount: number;
  confirmedOrdersCount: number;
  confirmedOrdersValue: number;
  actualReceivedPayments: number;
  outstandingPayments: number;
  lowStockCount: number;
  followUpsDueCount: number;
  totalCustomers: number;
  conversionRatePct: number;
  ordersByMonth: Array<{ month: string; orders: number; value: number }>;
  enquiriesByCategory: Array<{ category: string; count: number }>;
}
