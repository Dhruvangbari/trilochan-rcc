"use server";

import { revalidatePath } from "next/cache";
import {
  campaignSchema,
  manufacturingStepSchema,
  product3DAssetSchema,
  storySchema,
  tourHotspotSchema,
  tourLocationSchema,
  videoSchema,
} from "@/lib/validation/showroom-schemas";
import { requireAdminSession } from "@/services/auth-service";
import {
  deleteCampaign,
  deleteManufacturingStep,
  deleteProductStory,
  deleteProductVideo,
  deleteTourHotspot,
  deleteTourLocation,
  deleteVisitEnquiry,
  saveCampaign,
  saveManufacturingStep,
  saveProduct3DAsset,
  saveProductStory,
  saveProductVideo,
  saveTourHotspot,
  saveTourLocation,
  updateVisitEnquiry,
} from "@/services/showroom-service";
import type { VisitEnquiryStatus } from "@/types/database";
import type { ActionResult } from "./actions";

function refreshShowroomPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/visit");
  revalidatePath("/videos");
  revalidatePath("/virtual-tour");
  revalidatePath("/showroom");
  revalidatePath("/garden-studio");
  revalidatePath("/compare");
  revalidatePath("/about");
}

export async function saveCampaignAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = campaignSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid campaign." };
    await saveCampaign(parsed.data, id);
    refreshShowroomPaths();
    revalidatePath("/admin/campaigns");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save campaign." };
  }
}

export async function deleteCampaignAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteCampaign(id);
    refreshShowroomPaths();
    revalidatePath("/admin/campaigns");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete campaign." };
  }
}

export async function saveStoryAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = storySchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid story." };
    await saveProductStory(parsed.data, id);
    refreshShowroomPaths();
    revalidatePath("/admin/stories");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save story." };
  }
}

export async function deleteStoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteProductStory(id);
    refreshShowroomPaths();
    revalidatePath("/admin/stories");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete story." };
  }
}

export async function saveVideoAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = videoSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid video." };
    await saveProductVideo(parsed.data, id);
    refreshShowroomPaths();
    revalidatePath("/admin/videos");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save video." };
  }
}

export async function deleteVideoAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteProductVideo(id);
    refreshShowroomPaths();
    revalidatePath("/admin/videos");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete video." };
  }
}

export async function saveManufacturingStepAction(
  raw: unknown,
  id?: string
): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = manufacturingStepSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid step." };
    await saveManufacturingStep(parsed.data, id);
    refreshShowroomPaths();
    revalidatePath("/admin/manufacturing");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save manufacturing step." };
  }
}

export async function deleteManufacturingStepAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteManufacturingStep(id);
    refreshShowroomPaths();
    revalidatePath("/admin/manufacturing");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete manufacturing step." };
  }
}

export async function saveTourLocationAction(raw: unknown, id?: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = tourLocationSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid location." };
    await saveTourLocation(parsed.data, id);
    refreshShowroomPaths();
    revalidatePath("/admin/virtual-tour");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save tour location." };
  }
}

export async function deleteTourLocationAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteTourLocation(id);
    refreshShowroomPaths();
    revalidatePath("/admin/virtual-tour");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete tour location." };
  }
}

export async function saveTourHotspotAction(raw: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = tourHotspotSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid hotspot." };
    await saveTourHotspot(parsed.data);
    revalidatePath("/virtual-tour");
    revalidatePath("/admin/virtual-tour");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save hotspot." };
  }
}

export async function deleteTourHotspotAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteTourHotspot(id);
    revalidatePath("/virtual-tour");
    revalidatePath("/admin/virtual-tour");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete hotspot." };
  }
}

export async function saveProduct3DAssetAction(raw: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = product3DAssetSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Invalid 3D asset." };
    await saveProduct3DAsset(parsed.data);
    refreshShowroomPaths();
    revalidatePath("/admin/3d-assets");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save 3D/AR asset." };
  }
}

export async function updateVisitEnquiryAction(
  id: string,
  patch: { status?: VisitEnquiryStatus; admin_notes?: string | null }
): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await updateVisitEnquiry(id, patch);
    revalidatePath("/admin/visits");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update visit enquiry." };
  }
}

export async function deleteVisitEnquiryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    await deleteVisitEnquiry(id);
    revalidatePath("/admin/visits");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete visit enquiry." };
  }
}
