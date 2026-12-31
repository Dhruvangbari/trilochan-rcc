"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_ADMIN_COOKIE_NAME } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  categorySchema,
  enquiryStatusSchema,
  estimatorSettingsSchema,
  galleryImageSchema,
  loginSchema,
  productSchema,
  projectSchema,
  quotationSchema,
  siteSettingsSchema,
  trackingStatusSchema,
} from "@/lib/validation/schemas";
import { isDevSandboxAllowed, requireAdminSession } from "@/services/auth-service";
import {
  bulkUpdateProducts,
  deleteCategory,
  deleteEnquiry,
  deleteGalleryImage,
  deleteProduct,
  deleteProject,
  deleteQuotation,
  saveCategory,
  saveGalleryImage,
  saveProduct,
  saveProject,
  saveQuotation,
  updateEnquiryMeta,
  updateEstimatorSettings,
  updateSiteSettings,
} from "@/services/data-service";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

function revalidatePublicSite() {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/about");
  revalidatePath("/gallery");
  revalidatePath("/projects");
  revalidatePath("/visit");
  revalidatePath("/contact");
  revalidatePath("/estimator");
  revalidatePath("/bulk-order");
  revalidatePath("/catalogue");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
}

/* ----------------------------------------------------------------------------
   Authentication Actions
   -------------------------------------------------------------------------- */
export async function signInAdminAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Supabase credentials are not configured yet. Configure .env.local for live admin login.",
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid credentials." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { ok: false, error: "Invalid email or password." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { ok: false, error: "This account does not have administrator privileges." };
  }

  return { ok: true };
}

export async function resetAdminPasswordAction(email: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Password reset requires Supabase Authentication." };
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trilochan-rcc.vercel.app";
    await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${siteUrl}/admin/login`,
    });
  } catch {
    // Return neutral response regardless to prevent email enumeration
  }
  return { ok: true };
}

export async function enableDevSandboxAction(): Promise<ActionResult> {
  if (!isDevSandboxAllowed()) {
    return {
      ok: false,
      error: "Local dev sandbox is disabled outside local development mode.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(DEMO_ADMIN_COOKIE_NAME, "active", {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return { ok: true };
}

export async function signOutAdminAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}

/* ----------------------------------------------------------------------------
   Categories
   -------------------------------------------------------------------------- */
export async function saveCategoryAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid category data." };
    }
    await saveCategory(parsed.data, id);
    revalidatePublicSite();
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message !== "UNAUTHORIZED_ADMIN"
        ? err.message
        : "Not authorized to modify categories.",
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteCategory(id);
    revalidatePublicSite();
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message !== "UNAUTHORIZED_ADMIN"
        ? err.message
        : "Could not delete category.",
    };
  }
}

/* ----------------------------------------------------------------------------
   Products + Bulk Operations
   -------------------------------------------------------------------------- */
export async function saveProductAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid product data." };
    }
    await saveProduct(parsed.data, id);
    revalidatePublicSite();
    revalidatePath("/admin/products");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message !== "UNAUTHORIZED_ADMIN"
        ? err.message
        : "Could not save product.",
    };
  }
}

export async function bulkUpdateProductsAction(
  ids: string[],
  action: "publish" | "draft" | "archive" | "feature" | "unfeature"
): Promise<ActionResult<{ updated: number }>> {
  try {
    await requireAdminSession();
    const updated = await bulkUpdateProducts(ids, action);
    revalidatePublicSite();
    revalidatePath("/admin/products");
    return { ok: true, data: { updated } };
  } catch {
    return { ok: false, error: "Could not apply bulk update." };
  }
}

export async function deleteProductAction(id: string, archiveOnly = false): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteProduct(id, archiveOnly);
    revalidatePublicSite();
    revalidatePath("/admin/products");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update product." };
  }
}

/* ----------------------------------------------------------------------------
   Gallery
   -------------------------------------------------------------------------- */
export async function saveGalleryImageAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = galleryImageSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid gallery item." };
    }
    await saveGalleryImage(parsed.data, id);
    revalidatePublicSite();
    revalidatePath("/admin/gallery");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save gallery image." };
  }
}

export async function deleteGalleryImageAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteGalleryImage(id);
    revalidatePublicSite();
    revalidatePath("/admin/gallery");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete gallery image." };
  }
}

/* ----------------------------------------------------------------------------
   Enquiries & Bulk Orders
   -------------------------------------------------------------------------- */
export async function updateEnquiryStatusAction(id: string, status: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = enquiryStatusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };
    await updateEnquiryMeta(id, { status: parsed.data });
    revalidatePath("/admin");
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/bulk-orders");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update enquiry status." };
  }
}

export async function updateEnquiryNotesAction(id: string, admin_notes: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await updateEnquiryMeta(id, { admin_notes: admin_notes.trim().slice(0, 2000) || null });
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/bulk-orders");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save private notes." };
  }
}

export async function deleteEnquiryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteEnquiry(id);
    revalidatePath("/admin");
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/bulk-orders");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete enquiry." };
  }
}

/* ----------------------------------------------------------------------------
   Site Settings, Translations & Estimator Settings
   -------------------------------------------------------------------------- */
export async function updateSiteSettingsAction(raw: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = siteSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings." };
    }
    await updateSiteSettings(parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save site settings." };
  }
}

export async function updateEnquiryTrackingStatusAction(
  id: string,
  trackingStatus: string
): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = trackingStatusSchema.safeParse(trackingStatus);
    if (!parsed.success) return { ok: false, error: "Invalid tracking status." };
    await updateEnquiryMeta(id, { tracking_status: parsed.data });
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/bulk-orders");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update tracking status." };
  }
}

/* ----------------------------------------------------------------------------
   Projects & Quotations
   -------------------------------------------------------------------------- */
export async function saveProjectAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = projectSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid project data." };
    }
    await saveProject(parsed.data, id);
    revalidatePublicSite();
    revalidatePath("/admin/projects");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message !== "UNAUTHORIZED_ADMIN"
          ? err.message
          : "Could not save project.",
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteProject(id);
    revalidatePublicSite();
    revalidatePath("/admin/projects");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete project." };
  }
}

export async function saveQuotationAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = quotationSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid quotation data." };
    }
    await saveQuotation(parsed.data, id);
    revalidatePath("/admin");
    revalidatePath("/admin/quotations");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save quotation." };
  }
}

export async function deleteQuotationAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteQuotation(id);
    revalidatePath("/admin");
    revalidatePath("/admin/quotations");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete quotation." };
  }
}

export async function updateEstimatorSettingsAction(raw: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = estimatorSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid estimator settings." };
    }
    await updateEstimatorSettings(parsed.data);
    revalidatePath("/estimator");
    revalidatePath("/");
    revalidatePath("/admin/estimator");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save estimator settings." };
  }
}
