import crypto from "node:crypto";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CategoryInput,
  EnquiryInput,
  EstimatorSettingsInput,
  GalleryImageInput,
  ProductInput,
  ProjectInput,
  QuotationInput,
  SiteSettingsInput,
} from "@/lib/validation/schemas";
import { generateReferenceCode } from "@/lib/utils/format";
import type {
  AnalyticsSummary,
  AvailabilityStatus,
  Category,
  DashboardSummary,
  DataSourceMode,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  EstimatorSettings,
  GalleryImage,
  Product,
  Project,
  Quotation,
  QuotationStatus,
  SiteSettings,
  TrackingStatus,
} from "@/types/database";
import { readDemoDb, writeDemoDb } from "./demo-store";
import {
  createInitialDemoDatabase,
  DEFAULT_ESTIMATOR_SETTINGS,
} from "./demo-seed";

export function getDataSourceMode(): DataSourceMode {
  return isSupabaseConfigured() ? "supabase" : "demo";
}

function attachCategory(products: Product[], categories: Category[]): Product[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return products.map((p) => ({
    ...p,
    category: p.category_id ? (catMap.get(p.category_id) ?? null) : null,
  }));
}

function normalizeEnquiry(e: Partial<Enquiry> & Pick<Enquiry, "id" | "full_name" | "mobile" | "product_name" | "message" | "status" | "created_at" | "updated_at">): Enquiry {
  return {
    reference_code: e.reference_code ?? null,
    enquiry_type: e.enquiry_type ?? "general",
    customer_type: e.customer_type ?? null,
    company_name: e.company_name ?? null,
    email: e.email ?? null,
    product_id: e.product_id ?? null,
    quantity: e.quantity ?? null,
    project_location: e.project_location ?? null,
    delivery_preference: e.delivery_preference ?? null,
    expected_delivery_date: e.expected_delivery_date ?? null,
    admin_notes: e.admin_notes ?? null,
    tracking_status: e.tracking_status ?? "enquiry_received",
    source_page: e.source_page ?? null,
    ...e,
  };
}

/* ============================================================================
   Site Settings
   ========================================================================== */
/**
 * Memoized per request via React.cache() so layout + page + metadata share
 * a single public database query (zero cross-user/session leakage).
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "default")
        .single();
      if (!error && data) return data as SiteSettings;
    } catch {
      // Safe fallback
    }
  }
  return readDemoDb().site_settings;
});

export async function updateSiteSettings(input: SiteSettingsInput): Promise<SiteSettings> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert({
        id: "default",
        ...input,
        email: input.email || null,
        social_links: input.social_links ?? {},
        google_review_url: input.google_review_url ?? null,
        google_business_url: input.google_business_url ?? null,
        updated_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error("Failed to update site settings.");
    return data as SiteSettings;
  }

  const db = readDemoDb();
  const updated: SiteSettings = {
    ...db.site_settings,
    ...input,
    email: input.email || null,
    address_mr: input.address_mr ?? null,
    address_hi: input.address_hi ?? null,
    working_hours: input.working_hours ?? null,
    google_maps_embed_url: input.google_maps_embed_url ?? null,
    hero_headline_mr: input.hero_headline_mr ?? null,
    hero_headline_hi: input.hero_headline_hi ?? null,
    business_intro_mr: input.business_intro_mr ?? null,
    business_intro_hi: input.business_intro_hi ?? null,
    logo_url: input.logo_url ?? null,
    hero_image_url: input.hero_image_url ?? null,
    footer_note: input.footer_note ?? null,
    google_site_verification: input.google_site_verification ?? null,
    social_links: {
      instagram: input.social_links?.instagram ?? undefined,
      facebook: input.social_links?.facebook ?? undefined,
      youtube: input.social_links?.youtube ?? undefined,
      linkedin: input.social_links?.linkedin ?? undefined,
    },
    google_review_url: input.google_review_url ?? null,
    google_business_url: input.google_business_url ?? null,
    updated_at: now,
  };
  db.site_settings = updated;
  writeDemoDb(db);
  return updated;
}

/* ============================================================================
   Estimator Settings
   ========================================================================== */
export async function getEstimatorSettings(): Promise<EstimatorSettings> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("estimator_settings")
        .select("*")
        .eq("id", "default")
        .single();
      if (!error && data) return data as EstimatorSettings;
    } catch {
      return DEFAULT_ESTIMATOR_SETTINGS;
    }
  }
  const db = readDemoDb();
  return db.estimator_settings ?? DEFAULT_ESTIMATOR_SETTINGS;
}

export async function updateEstimatorSettings(
  input: EstimatorSettingsInput
): Promise<EstimatorSettings> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("estimator_settings")
      .upsert({
        id: "default",
        ...input,
        rate_label: input.rate_label || null,
        disclaimer_text_mr: input.disclaimer_text_mr || null,
        disclaimer_text_hi: input.disclaimer_text_hi || null,
        updated_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error("Failed to save estimator settings.");
    return data as EstimatorSettings;
  }

  const db = readDemoDb();
  const updated: EstimatorSettings = {
    id: "default",
    default_panel_width_ft: input.default_panel_width_ft ?? null,
    default_panel_height_ft: input.default_panel_height_ft ?? null,
    rate_per_section_inr: input.rate_per_section_inr ?? null,
    rate_label: input.rate_label || null,
    disclaimer_text: input.disclaimer_text,
    disclaimer_text_mr: input.disclaimer_text_mr || null,
    disclaimer_text_hi: input.disclaimer_text_hi || null,
    updated_at: now,
  };
  db.estimator_settings = updated;
  writeDemoDb(db);
  return updated;
}

/* ============================================================================
   Categories
   ========================================================================== */
export async function getCategories(options?: {
  includeInactive?: boolean;
}): Promise<Category[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      let query = supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (!options?.includeInactive) {
        query = query.eq("is_active", true);
      }
      const { data, error } = await query;
      if (!error && data) return data as Category[];
    } catch {
      return [];
    }
  }

  const db = readDemoDb();
  return db.categories
    .filter((c) => options?.includeInactive || c.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function saveCategory(
  input: CategoryInput,
  id?: string
): Promise<Category> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const payload = { ...input, updated_at: now };
    const result = id
      ? await supabase.from("categories").update(payload).eq("id", id).select("*").single()
      : await supabase.from("categories").insert(payload).select("*").single();
    if (result.error) {
      if (result.error.code === "23505") {
        throw new Error("A category with this slug already exists.");
      }
      throw new Error("Failed to save category.");
    }
    return result.data as Category;
  }

  const db = readDemoDb();
  if (db.categories.some((c) => c.slug === input.slug && c.id !== id)) {
    throw new Error("A category with this slug already exists.");
  }

  if (id) {
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Category not found.");
    const updated: Category = {
      ...db.categories[idx],
      ...input,
      name_mr: input.name_mr ?? null,
      name_hi: input.name_hi ?? null,
      description: input.description ?? null,
      description_mr: input.description_mr ?? null,
      description_hi: input.description_hi ?? null,
      image_url: input.image_url ?? null,
      image_alt: input.image_alt ?? null,
      updated_at: now,
    };
    db.categories[idx] = updated;
    writeDemoDb(db);
    return updated;
  }

  const created: Category = {
    id: crypto.randomUUID(),
    ...input,
    name_mr: input.name_mr ?? null,
    name_hi: input.name_hi ?? null,
    description: input.description ?? null,
    description_mr: input.description_mr ?? null,
    description_hi: input.description_hi ?? null,
    image_url: input.image_url ?? null,
    image_alt: input.image_alt ?? null,
    created_at: now,
    updated_at: now,
  };
  db.categories.push(created);
  writeDemoDb(db);
  return created;
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id)
      .eq("is_archived", false);
    if ((count ?? 0) > 0) {
      throw new Error("Cannot delete a category that is still assigned to products.");
    }
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw new Error("Failed to delete category.");
    return;
  }

  const db = readDemoDb();
  if (db.products.some((p) => p.category_id === id && !p.is_archived)) {
    throw new Error("Cannot delete a category that is still assigned to products.");
  }
  db.categories = db.categories.filter((c) => c.id !== id);
  writeDemoDb(db);
}

/* ============================================================================
   Products
   ========================================================================== */
export interface ProductQueryOptions {
  includeUnpublished?: boolean;
  includeArchived?: boolean;
  featuredOnly?: boolean;
  categorySlug?: string;
  availability?: AvailabilityStatus;
  search?: string;
}

export async function getProducts(
  options?: ProductQueryOptions
): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      let query = supabase
        .from("products")
        .select("*, category:categories(*), images:product_images(*), variants:product_variants(*)")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!options?.includeUnpublished) query = query.eq("is_published", true);
      if (!options?.includeArchived) query = query.eq("is_archived", false);
      if (options?.featuredOnly) query = query.eq("is_featured", true);
      if (options?.availability) query = query.eq("availability", options.availability);

      const { data, error } = await query;
      if (!error && data) {
        let list = (data as Product[]).map((p) => ({
          ...p,
          images: [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
          variants: [...(p.variants ?? [])].sort((a, b) => a.sort_order - b.sort_order),
        }));
        if (options?.categorySlug && options.categorySlug !== "all") {
          list = list.filter((p) => p.category?.slug === options.categorySlug);
        }
        if (options?.search?.trim()) {
          const term = options.search.trim().toLowerCase();
          list = list.filter((p) =>
            [p.name, p.name_mr, p.name_hi, p.short_description, p.material, p.category?.name]
              .filter(Boolean)
              .some((field) => String(field).toLowerCase().includes(term))
          );
        }
        return list;
      }
    } catch {
      return [];
    }
  }

  const db = readDemoDb();
  let list = attachCategory(db.products, db.categories);

  if (!options?.includeUnpublished) list = list.filter((p) => p.is_published);
  if (!options?.includeArchived) list = list.filter((p) => !p.is_archived);
  if (options?.featuredOnly) list = list.filter((p) => p.is_featured);
  if (options?.availability) list = list.filter((p) => p.availability === options.availability);
  if (options?.categorySlug && options.categorySlug !== "all") {
    list = list.filter((p) => p.category?.slug === options.categorySlug);
  }
  if (options?.search?.trim()) {
    const term = options.search.trim().toLowerCase();
    list = list.filter((p) =>
      [p.name, p.name_mr, p.name_hi, p.short_description, p.material, p.category?.name]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    );
  }

  return list.sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(product: Product, limit = 3): Promise<Product[]> {
  const all = await getProducts();
  const others = all.filter((p) => p.id !== product.id);
  const sameCategory = others.filter(
    (p) => p.category_id && p.category_id === product.category_id
  );
  const rest = others.filter((p) => p.category_id !== product.category_id);
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function saveProduct(input: ProductInput, id?: string): Promise<Product> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const baseFields = {
      category_id: input.category_id || null,
      slug: input.slug,
      name: input.name,
      name_mr: input.name_mr ?? null,
      name_hi: input.name_hi ?? null,
      short_description: input.short_description ?? null,
      short_description_mr: input.short_description_mr ?? null,
      short_description_hi: input.short_description_hi ?? null,
      description: input.description ?? null,
      description_mr: input.description_mr ?? null,
      description_hi: input.description_hi ?? null,
      dimensions: input.dimensions ?? null,
      material: input.material ?? null,
      price: input.price ?? null,
      price_label: input.price_label ?? null,
      availability: input.availability,
      is_featured: input.is_featured,
      is_published: input.is_published,
      is_archived: input.is_archived,
      is_placeholder: input.is_placeholder,
      sort_order: input.sort_order,
      seo_title: input.seo_title ?? null,
      seo_description: input.seo_description ?? null,
      updated_at: now,
    };

    const result = id
      ? await supabase.from("products").update(baseFields).eq("id", id).select("id").single()
      : await supabase.from("products").insert(baseFields).select("id").single();

    if (result.error) {
      if (result.error.code === "23505") {
        throw new Error("A product with this slug already exists.");
      }
      throw new Error("Failed to save product.");
    }

    const productId = result.data.id as string;
    await supabase.from("product_images").delete().eq("product_id", productId);
    if (input.images.length > 0) {
      await supabase.from("product_images").insert(
        input.images.map((img, index) => ({
          product_id: productId,
          url: img.url,
          alt_text: img.alt_text ?? null,
          is_primary: img.is_primary || index === 0,
          sort_order: index,
        }))
      );
    }

    await supabase.from("product_variants").delete().eq("product_id", productId);
    if (input.variants.length > 0) {
      await supabase.from("product_variants").insert(
        input.variants.map((variant, index) => ({
          product_id: productId,
          label: variant.label,
          dimensions: variant.dimensions ?? null,
          price: variant.price ?? null,
          availability: variant.availability,
          sort_order: index,
        }))
      );
    }

    const refreshed = await getProducts({ includeUnpublished: true, includeArchived: true });
    const saved = refreshed.find((p) => p.id === productId);
    if (!saved) throw new Error("Failed to load saved product.");
    return saved;
  }

  const db = readDemoDb();
  if (db.products.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new Error("A product with this slug already exists.");
  }

  const productId = id ?? crypto.randomUUID();
  const existing = id ? db.products.find((p) => p.id === id) : undefined;
  const record: Product = {
    id: productId,
    category_id: input.category_id || null,
    slug: input.slug,
    name: input.name,
    name_mr: input.name_mr ?? null,
    name_hi: input.name_hi ?? null,
    short_description: input.short_description ?? null,
    short_description_mr: input.short_description_mr ?? null,
    short_description_hi: input.short_description_hi ?? null,
    description: input.description ?? null,
    description_mr: input.description_mr ?? null,
    description_hi: input.description_hi ?? null,
    dimensions: input.dimensions ?? null,
    material: input.material ?? null,
    price: input.price ?? null,
    price_label: input.price_label ?? null,
    availability: input.availability,
    is_featured: input.is_featured,
    is_published: input.is_published,
    is_archived: input.is_archived,
    is_placeholder: input.is_placeholder,
    sort_order: input.sort_order,
    seo_title: input.seo_title ?? null,
    seo_description: input.seo_description ?? null,
    created_at: existing?.created_at ?? now,
    updated_at: now,
    images: input.images.map((img, index) => ({
      id: crypto.randomUUID(),
      product_id: productId,
      url: img.url,
      alt_text: img.alt_text ?? null,
      sort_order: index,
      is_primary: img.is_primary || index === 0,
      created_at: now,
    })),
    variants: input.variants.map((variant, index) => ({
      id: crypto.randomUUID(),
      product_id: productId,
      label: variant.label,
      dimensions: variant.dimensions ?? null,
      price: variant.price ?? null,
      availability: variant.availability,
      sort_order: index,
      created_at: now,
    })),
  };

  if (existing) {
    db.products = db.products.map((p) => (p.id === id ? record : p));
  } else {
    db.products.push(record);
  }
  writeDemoDb(db);
  return attachCategory([record], db.categories)[0];
}

export async function bulkUpdateProducts(
  ids: string[],
  action: "publish" | "draft" | "archive" | "feature" | "unfeature"
): Promise<number> {
  if (ids.length === 0) return 0;
  const now = new Date().toISOString();
  const patch: Partial<Product> =
    action === "publish"
      ? { is_published: true, is_archived: false }
      : action === "draft"
        ? { is_published: false }
        : action === "archive"
          ? { is_archived: true, is_published: false }
          : action === "feature"
            ? { is_featured: true }
            : { is_featured: false };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("products")
      .update({ ...patch, updated_at: now })
      .in("id", ids);
    if (error) throw new Error("Bulk update failed.");
    return ids.length;
  }

  const db = readDemoDb();
  const idSet = new Set(ids);
  let count = 0;
  db.products = db.products.map((p) => {
    if (!idSet.has(p.id)) return p;
    count += 1;
    return { ...p, ...patch, updated_at: now };
  });
  writeDemoDb(db);
  return count;
}

export async function deleteProduct(id: string, archiveOnly = false): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (archiveOnly) {
      const { error } = await supabase
        .from("products")
        .update({ is_archived: true, is_published: false })
        .eq("id", id);
      if (error) throw new Error("Failed to archive product.");
      return;
    }
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error("Failed to delete product.");
    return;
  }

  const db = readDemoDb();
  if (archiveOnly) {
    db.products = db.products.map((p) =>
      p.id === id
        ? { ...p, is_archived: true, is_published: false, updated_at: new Date().toISOString() }
        : p
    );
  } else {
    db.products = db.products.filter((p) => p.id !== id);
  }
  writeDemoDb(db);
}

/* ============================================================================
   Gallery
   ========================================================================== */
export async function getGalleryImages(options?: {
  includeUnpublished?: boolean;
}): Promise<GalleryImage[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      let query = supabase
        .from("gallery_images")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (!options?.includeUnpublished) query = query.eq("is_published", true);
      const { data, error } = await query;
      if (!error && data) return data as GalleryImage[];
    } catch {
      return [];
    }
  }

  const db = readDemoDb();
  return db.gallery_images
    .filter((img) => options?.includeUnpublished || img.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function saveGalleryImage(
  input: GalleryImageInput,
  id?: string
): Promise<GalleryImage> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const payload = { ...input, updated_at: now };
    const result = id
      ? await supabase.from("gallery_images").update(payload).eq("id", id).select("*").single()
      : await supabase.from("gallery_images").insert(payload).select("*").single();
    if (result.error) throw new Error("Failed to save gallery image.");
    return result.data as GalleryImage;
  }

  const db = readDemoDb();
  if (id) {
    const idx = db.gallery_images.findIndex((img) => img.id === id);
    if (idx === -1) throw new Error("Gallery image not found.");
    const updated: GalleryImage = {
      ...db.gallery_images[idx],
      ...input,
      title_mr: input.title_mr ?? null,
      title_hi: input.title_hi ?? null,
      caption: input.caption ?? null,
      caption_mr: input.caption_mr ?? null,
      caption_hi: input.caption_hi ?? null,
      alt_text: input.alt_text ?? null,
      updated_at: now,
    };
    db.gallery_images[idx] = updated;
    writeDemoDb(db);
    return updated;
  }

  const created: GalleryImage = {
    id: crypto.randomUUID(),
    ...input,
    title_mr: input.title_mr ?? null,
    title_hi: input.title_hi ?? null,
    caption: input.caption ?? null,
    caption_mr: input.caption_mr ?? null,
    caption_hi: input.caption_hi ?? null,
    alt_text: input.alt_text ?? null,
    created_at: now,
    updated_at: now,
  };
  db.gallery_images.push(created);
  writeDemoDb(db);
  return created;
}

export async function deleteGalleryImage(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("gallery_images").delete().eq("id", id);
    if (error) throw new Error("Failed to delete gallery image.");
    return;
  }

  const db = readDemoDb();
  db.gallery_images = db.gallery_images.filter((img) => img.id !== id);
  writeDemoDb(db);
}

/* ============================================================================
   Enquiries & Bulk Orders
   ========================================================================== */
export async function createEnquiry(
  input: EnquiryInput
): Promise<{ id: string; reference_code: string }> {
  const now = new Date().toISOString();
  const referenceCode = generateReferenceCode("TRCC");
  const payload = {
    reference_code: referenceCode,
    enquiry_type: input.enquiry_type ?? "general",
    customer_type: input.customer_type || null,
    company_name: input.company_name || null,
    full_name: input.full_name,
    mobile: input.mobile,
    email: input.email || null,
    product_id: input.product_id || null,
    product_name: input.product_name,
    quantity: input.quantity || null,
    project_location: input.project_location || null,
    delivery_preference: input.delivery_preference || null,
    expected_delivery_date: input.expected_delivery_date || null,
    message: input.message,
    admin_notes: null,
    status: "new" as EnquiryStatus,
    tracking_status: "enquiry_received" as TrackingStatus,
    source_page: input.source_page || null,
  };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("enquiries")
      .insert(payload)
      .select("id, reference_code")
      .single();
    if (error) throw new Error("Could not store enquiry.");
    return {
      id: data.id as string,
      reference_code: (data.reference_code as string) || referenceCode,
    };
  }

  const db = readDemoDb();
  const id = crypto.randomUUID();
  db.enquiries.unshift({
    id,
    ...payload,
    created_at: now,
    updated_at: now,
  });
  writeDemoDb(db);
  return { id, reference_code: referenceCode };
}

export async function trackEnquiryByReference(referenceCode: string): Promise<{
  reference_code: string;
  enquiry_type: EnquiryType;
  tracking_status: TrackingStatus;
  product_name: string;
  created_at: string;
  updated_at: string;
} | null> {
  const normalized = referenceCode.trim().toUpperCase();
  if (!normalized) return null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.rpc("track_enquiry_status", {
        p_ref: normalized,
      });
      if (error || !Array.isArray(data) || data.length === 0) return null;
      const row = data[0] as {
        reference_code: string;
        enquiry_type: EnquiryType;
        tracking_status: TrackingStatus;
        product_name: string;
        created_at: string;
        updated_at: string;
      };
      return row;
    } catch {
      return null;
    }
  }

  const match = readDemoDb().enquiries.find(
    (e) => (e.reference_code ?? "").toUpperCase() === normalized
  );
  if (!match || !match.reference_code) return null;
  return {
    reference_code: match.reference_code,
    enquiry_type: match.enquiry_type ?? "general",
    tracking_status: match.tracking_status ?? "enquiry_received",
    product_name: match.product_name,
    created_at: match.created_at,
    updated_at: match.updated_at,
  };
}

export async function getEnquiries(options?: {
  status?: EnquiryStatus | "all";
  enquiryType?: EnquiryType | "all";
  search?: string;
}): Promise<Enquiry[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (options?.status && options.status !== "all") {
      query = query.eq("status", options.status);
    }
    if (options?.enquiryType && options.enquiryType !== "all") {
      query = query.eq("enquiry_type", options.enquiryType);
    }
    const { data, error } = await query;
    if (error) throw new Error("Could not load enquiries.");
    let list = (data ?? []).map((row) => normalizeEnquiry(row as Enquiry));
    if (options?.search?.trim()) {
      const term = options.search.trim().toLowerCase();
      list = list.filter((e) =>
        [e.full_name, e.company_name, e.mobile, e.email, e.product_name, e.project_location, e.message]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(term))
      );
    }
    return list;
  }

  let list = readDemoDb().enquiries.map((row) => normalizeEnquiry(row));
  if (options?.status && options.status !== "all") {
    list = list.filter((e) => e.status === options.status);
  }
  if (options?.enquiryType && options.enquiryType !== "all") {
    list = list.filter((e) => e.enquiry_type === options.enquiryType);
  }
  if (options?.search?.trim()) {
    const term = options.search.trim().toLowerCase();
    list = list.filter((e) =>
      [e.full_name, e.company_name, e.mobile, e.email, e.product_name, e.project_location, e.message]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(term))
    );
  }
  return list;
}

export async function updateEnquiryMeta(
  id: string,
  patch: {
    status?: EnquiryStatus;
    tracking_status?: TrackingStatus;
    admin_notes?: string | null;
  }
): Promise<Enquiry> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("enquiries")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error("Failed to update enquiry.");
    return normalizeEnquiry(data as Enquiry);
  }

  const db = readDemoDb();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error("Enquiry not found.");
  const next = normalizeEnquiry({
    ...db.enquiries[idx],
    ...patch,
    updated_at: now,
  });
  db.enquiries[idx] = next;
  writeDemoDb(db);
  return next;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<Enquiry> {
  return updateEnquiryMeta(id, { status });
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) throw new Error("Failed to delete enquiry.");
    return;
  }
  const db = readDemoDb();
  db.enquiries = db.enquiries.filter((e) => e.id !== id);
  writeDemoDb(db);
}

/* ============================================================================
   First-Party Privacy-Friendly Analytics (no cookies, no PII)
   ========================================================================== */
export async function recordAnalyticsEvent(event: {
  event_type: import("@/types/database").AnalyticsEventType;
  path: string;
  label?: string | null;
  device_type?: "mobile" | "tablet" | "desktop" | null;
}): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.from("analytics_events").insert({
        event_type: event.event_type,
        path: event.path,
        label: event.label ?? null,
        device_type: event.device_type ?? null,
      });
    } catch {
      // Analytics must never break user flows
    }
    return;
  }

  const db = readDemoDb();
  if (!Array.isArray(db.analytics_events)) db.analytics_events = [];
  if (
    event.event_type === "page_view" ||
    event.event_type === "product_view" ||
    event.event_type === "whatsapp_click" ||
    event.event_type === "estimator_use"
  ) {
    db.analytics_events.push({
      event_type: event.event_type,
      path: event.path,
      label: event.label ?? null,
      created_at: now,
    });
  }
  // Cap local array size to avoid unbounded JSON growth
  if (db.analytics_events.length > 2000) {
    db.analytics_events = db.analytics_events.slice(-2000);
  }
  writeDemoDb(db);
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  let events: Array<{ event_type: string; label: string | null }> = [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase
        .from("analytics_events")
        .select("event_type, label")
        .limit(2000);
      events = (data ?? []) as Array<{ event_type: string; label: string | null }>;
    } catch {
      events = [];
    }
  } else {
    events = readDemoDb().analytics_events ?? [];
  }

  const productCounts = new Map<string, number>();
  let totalPageViews = 0;
  let totalProductViews = 0;
  let totalWhatsAppClicks = 0;
  let totalEstimatorUses = 0;

  for (const ev of events) {
    if (ev.event_type === "page_view") totalPageViews += 1;
    if (ev.event_type === "product_view") {
      totalProductViews += 1;
      if (ev.label) {
        productCounts.set(ev.label, (productCounts.get(ev.label) ?? 0) + 1);
      }
    }
    if (ev.event_type === "whatsapp_click") totalWhatsAppClicks += 1;
    if (ev.event_type === "estimator_use") totalEstimatorUses += 1;
  }

  const topProducts = Array.from(productCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalPageViews,
    totalProductViews,
    totalWhatsAppClicks,
    totalEstimatorUses,
    topProducts,
  };
}

/* ============================================================================
   Completed Projects
   ========================================================================== */
export async function getProjects(options?: {
  includeUnpublished?: boolean;
}): Promise<Project[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      let query = supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (!options?.includeUnpublished) query = query.eq("is_published", true);
      const { data, error } = await query;
      if (!error && data) return data as Project[];
    } catch {
      return [];
    }
  }

  const list = readDemoDb().projects ?? [];
  return list
    .filter((p) => options?.includeUnpublished || p.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function saveProject(input: ProjectInput, id?: string): Promise<Project> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const payload = { ...input, updated_at: now };
    const result = id
      ? await supabase.from("projects").update(payload).eq("id", id).select("*").single()
      : await supabase.from("projects").insert(payload).select("*").single();
    if (result.error) {
      if (result.error.code === "23505") {
        throw new Error("A project with this slug already exists.");
      }
      throw new Error("Failed to save project.");
    }
    return result.data as Project;
  }

  const db = readDemoDb();
  if (!Array.isArray(db.projects)) db.projects = [];
  if (db.projects.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new Error("A project with this slug already exists.");
  }

  const record: Project = {
    id: id ?? crypto.randomUUID(),
    ...input,
    title_mr: input.title_mr ?? null,
    title_hi: input.title_hi ?? null,
    description: input.description ?? null,
    description_mr: input.description_mr ?? null,
    description_hi: input.description_hi ?? null,
    location: input.location ?? null,
    products_used: input.products_used ?? null,
    image_alt: input.image_alt ?? null,
    before_image_url: input.before_image_url ?? null,
    created_at: id
      ? (db.projects.find((p) => p.id === id)?.created_at ?? now)
      : now,
    updated_at: now,
  };

  if (id) {
    db.projects = db.projects.map((p) => (p.id === id ? record : p));
  } else {
    db.projects.push(record);
  }
  writeDemoDb(db);
  return record;
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error("Failed to delete project.");
    return;
  }
  const db = readDemoDb();
  db.projects = (db.projects ?? []).filter((p) => p.id !== id);
  writeDemoDb(db);
}

/* ============================================================================
   Quotations (Admin Only)
   ========================================================================== */
export async function getQuotations(options?: {
  status?: QuotationStatus | "all";
}): Promise<Quotation[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("quotations")
      .select("*")
      .order("created_at", { ascending: false });
    if (options?.status && options.status !== "all") {
      query = query.eq("status", options.status);
    }
    const { data, error } = await query;
    if (error) throw new Error("Could not load quotations.");
    return (data ?? []) as Quotation[];
  }

  let list = readDemoDb().quotations ?? [];
  if (options?.status && options.status !== "all") {
    list = list.filter((q) => q.status === options.status);
  }
  return list;
}

export async function saveQuotation(
  input: QuotationInput,
  id?: string
): Promise<Quotation> {
  const now = new Date().toISOString();
  const computedTotal =
    input.total_indicative !== null && input.total_indicative !== undefined
      ? input.total_indicative
      : null;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const payload = {
      enquiry_id: input.enquiry_id || null,
      enquiry_reference: input.enquiry_reference || null,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_email: input.customer_email || null,
      project_location: input.project_location || null,
      items: input.items,
      notes: input.notes || null,
      validity_note: input.validity_note || null,
      total_indicative: computedTotal,
      status: input.status,
      updated_at: now,
    };
    const result = id
      ? await supabase.from("quotations").update(payload).eq("id", id).select("*").single()
      : await supabase
          .from("quotations")
          .insert({ ...payload, quote_number: generateReferenceCode("QTN") })
          .select("*")
          .single();
    if (result.error) throw new Error("Failed to save quotation.");
    return result.data as Quotation;
  }

  const db = readDemoDb();
  if (!Array.isArray(db.quotations)) db.quotations = [];
  const existing = id ? db.quotations.find((q) => q.id === id) : undefined;
  const record: Quotation = {
    id: id ?? crypto.randomUUID(),
    quote_number: existing?.quote_number ?? generateReferenceCode("QTN"),
    enquiry_id: input.enquiry_id || null,
    enquiry_reference: input.enquiry_reference || null,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    customer_email: input.customer_email || null,
    project_location: input.project_location || null,
    items: input.items.map((item) => ({
      product_name: item.product_name,
      variant_label: item.variant_label ?? null,
      quantity: item.quantity,
      unit_rate: item.unit_rate ?? null,
      notes: item.notes ?? null,
    })),
    notes: input.notes || null,
    validity_note: input.validity_note || null,
    total_indicative: computedTotal,
    status: input.status,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  if (existing) {
    db.quotations = db.quotations.map((q) => (q.id === id ? record : q));
  } else {
    db.quotations.unshift(record);
  }
  writeDemoDb(db);
  return record;
}

export async function deleteQuotation(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("quotations").delete().eq("id", id);
    if (error) throw new Error("Failed to delete quotation.");
    return;
  }
  const db = readDemoDb();
  db.quotations = (db.quotations ?? []).filter((q) => q.id !== id);
  writeDemoDb(db);
}

/* ============================================================================
   Admin Summary & Demo Reset
   ========================================================================== */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [products, categories, enquiries, analytics, projects, quotations] =
    await Promise.all([
      getProducts({ includeUnpublished: true, includeArchived: true }),
      getCategories({ includeInactive: true }),
      getEnquiries(),
      getAnalyticsSummary(),
      getProjects({ includeUnpublished: true }),
      getQuotations().catch(() => [] as Quotation[]),
    ]);

  const activeProducts = products.filter((p) => !p.is_archived);
  return {
    totalProducts: activeProducts.length,
    publishedProducts: activeProducts.filter((p) => p.is_published).length,
    draftProducts: activeProducts.filter((p) => !p.is_published).length,
    archivedProducts: products.filter((p) => p.is_archived).length,
    totalCategories: categories.length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
    bulkEnquiries: enquiries.filter((e) => e.enquiry_type === "bulk").length,
    totalEnquiries: enquiries.length,
    pendingQuotations: quotations.filter(
      (q) => q.status === "draft" || q.status === "sent"
    ).length,
    totalProjects: projects.length,
    availability: {
      in_stock: activeProducts.filter((p) => p.availability === "in_stock").length,
      made_to_order: activeProducts.filter((p) => p.availability === "made_to_order").length,
      out_of_stock: activeProducts.filter((p) => p.availability === "out_of_stock").length,
    },
    recentEnquiries: enquiries.slice(0, 5),
    analytics,
  };
}

export async function resetDemoData(): Promise<void> {
  if (isSupabaseConfigured()) return;
  writeDemoDb(createInitialDemoDatabase());
}
