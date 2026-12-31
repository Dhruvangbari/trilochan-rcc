import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CampaignInput,
  ManufacturingStepInput,
  Product3DAssetInput,
  StoryInput,
  TourHotspotInput,
  TourLocationInput,
  VideoInput,
  VisitEnquiryInput,
} from "@/lib/validation/showroom-schemas";
import type {
  AnalyticsEventType,
  Campaign,
  ManufacturingStep,
  Product3DAsset,
  ProductStory,
  ProductVideo,
  ShowroomAnalyticsSummary,
  TourHotspot,
  TourLocation,
  VisitEnquiry,
  VisitEnquiryStatus,
} from "@/types/database";
export { getShopOpenStatus } from "@/lib/utils/shop-hours";

/* ============================================================================
   Campaigns & Festival Themes (auto-filters expired dates)
   ========================================================================== */
export async function getCampaigns(options?: {
  includeInactive?: boolean;
}): Promise<Campaign[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("start_date", { ascending: false });
    if (error || !data) return [];
    const list = data as Campaign[];
    if (options?.includeInactive) return list;
    const today = new Date().toISOString().slice(0, 10);
    return list.filter(
      (c) => c.is_enabled && c.start_date <= today && c.end_date >= today
    );
  } catch {
    return [];
  }
}

export async function saveCampaign(input: CampaignInput, id?: string): Promise<Campaign> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    name: input.name,
    theme: input.theme,
    banner_text: input.banner_text,
    banner_text_mr: input.banner_text_mr || null,
    banner_text_hi: input.banner_text_hi || null,
    message: input.message || null,
    offer_details: input.offer_details || null,
    accent_hex: input.accent_hex || null,
    image_url: input.image_url || null,
    start_date: input.start_date,
    end_date: input.end_date,
    is_enabled: input.is_enabled,
    sort_order: input.sort_order,
  };
  const result = id
    ? await supabase.from("campaigns").update(payload).eq("id", id).select("*").single()
    : await supabase.from("campaigns").insert(payload).select("*").single();
  if (result.error) throw new Error("Failed to save campaign.");
  return result.data as Campaign;
}

export async function deleteCampaign(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("campaigns").delete().eq("id", id);
  if (error) throw new Error("Failed to delete campaign.");
}

/* ============================================================================
   Product Stories
   ========================================================================== */
export async function getProductStories(options?: {
  includeUnpublished?: boolean;
}): Promise<ProductStory[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("product_stories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (!options?.includeUnpublished) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error || !data) return [];
    const list = data as ProductStory[];
    if (options?.includeUnpublished) return list;
    const today = new Date().toISOString().slice(0, 10);
    return list.filter(
      (s) =>
        (!s.start_date || s.start_date <= today) &&
        (!s.end_date || s.end_date >= today)
    );
  } catch {
    return [];
  }
}

export async function saveProductStory(input: StoryInput, id?: string): Promise<ProductStory> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    category: input.category,
    title: input.title,
    title_mr: input.title_mr || null,
    title_hi: input.title_hi || null,
    caption: input.caption || null,
    caption_mr: input.caption_mr || null,
    caption_hi: input.caption_hi || null,
    media_type: input.media_type,
    media_url: input.media_url,
    thumbnail_url: input.thumbnail_url || null,
    product_slug: input.product_slug || null,
    duration_sec: input.duration_sec,
    start_date: input.start_date || null,
    end_date: input.end_date || null,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };
  const result = id
    ? await supabase.from("product_stories").update(payload).eq("id", id).select("*").single()
    : await supabase.from("product_stories").insert(payload).select("*").single();
  if (result.error) throw new Error("Failed to save story.");
  return result.data as ProductStory;
}

export async function deleteProductStory(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("product_stories").delete().eq("id", id);
  if (error) throw new Error("Failed to delete story.");
}

/* ============================================================================
   Product Videos
   ========================================================================== */
export async function getProductVideos(options?: {
  includeUnpublished?: boolean;
}): Promise<ProductVideo[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("product_videos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (!options?.includeUnpublished) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return data as ProductVideo[];
  } catch {
    return [];
  }
}

export async function saveProductVideo(input: VideoInput, id?: string): Promise<ProductVideo> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    category: input.category,
    title: input.title,
    title_mr: input.title_mr || null,
    title_hi: input.title_hi || null,
    description: input.description || null,
    video_url: input.video_url,
    thumbnail_url: input.thumbnail_url || null,
    caption_url: input.caption_url || null,
    orientation: input.orientation,
    product_slug: input.product_slug || null,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };
  const result = id
    ? await supabase.from("product_videos").update(payload).eq("id", id).select("*").single()
    : await supabase.from("product_videos").insert(payload).select("*").single();
  if (result.error) throw new Error("Failed to save video.");
  return result.data as ProductVideo;
}

export async function deleteProductVideo(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("product_videos").delete().eq("id", id);
  if (error) throw new Error("Failed to delete video.");
}

/* ============================================================================
   Manufacturing Steps (owner-managed verified steps only)
   ========================================================================== */
export async function getManufacturingSteps(options?: {
  includeUnpublished?: boolean;
}): Promise<ManufacturingStep[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("manufacturing_steps")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("step_number", { ascending: true });
    if (!options?.includeUnpublished) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return data as ManufacturingStep[];
  } catch {
    return [];
  }
}

export async function saveManufacturingStep(
  input: ManufacturingStepInput,
  id?: string
): Promise<ManufacturingStep> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    step_number: input.step_number,
    title: input.title,
    title_mr: input.title_mr || null,
    title_hi: input.title_hi || null,
    body: input.body,
    body_mr: input.body_mr || null,
    body_hi: input.body_hi || null,
    media_url: input.media_url || null,
    media_type: input.media_type,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };
  const result = id
    ? await supabase.from("manufacturing_steps").update(payload).eq("id", id).select("*").single()
    : await supabase.from("manufacturing_steps").insert(payload).select("*").single();
  if (result.error) throw new Error("Failed to save manufacturing step.");
  return result.data as ManufacturingStep;
}

export async function deleteManufacturingStep(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("manufacturing_steps").delete().eq("id", id);
  if (error) throw new Error("Failed to delete manufacturing step.");
}

/* ============================================================================
   360° Virtual Tour Locations & Hotspots
   ========================================================================== */
export async function getTourLocations(options?: {
  includeUnpublished?: boolean;
}): Promise<TourLocation[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    let locQuery = supabase
      .from("tour_locations")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!options?.includeUnpublished) locQuery = locQuery.eq("is_published", true);
    const [locRes, hsRes] = await Promise.all([
      locQuery,
      supabase.from("tour_hotspots").select("*"),
    ]);
    if (locRes.error || !locRes.data) return [];
    const hotspots = (hsRes.data ?? []) as TourHotspot[];
    return (locRes.data as TourLocation[]).map((loc) => ({
      ...loc,
      hotspots: hotspots.filter((h) => h.location_id === loc.id),
    }));
  } catch {
    return [];
  }
}

export async function saveTourLocation(
  input: TourLocationInput,
  id?: string
): Promise<TourLocation> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    name: input.name,
    name_mr: input.name_mr || null,
    name_hi: input.name_hi || null,
    description: input.description || null,
    panorama_url: input.panorama_url,
    is_equirectangular: input.is_equirectangular,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };
  const result = id
    ? await supabase.from("tour_locations").update(payload).eq("id", id).select("*").single()
    : await supabase.from("tour_locations").insert(payload).select("*").single();
  if (result.error) throw new Error("Failed to save tour location.");
  return result.data as TourLocation;
}

export async function deleteTourLocation(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tour_locations").delete().eq("id", id);
  if (error) throw new Error("Failed to delete tour location.");
}

export async function saveTourHotspot(input: TourHotspotInput): Promise<TourHotspot> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tour_hotspots")
    .insert({
      location_id: input.location_id,
      label: input.label,
      note: input.note || null,
      yaw: input.yaw,
      pitch: input.pitch,
      product_slug: input.product_slug || null,
      target_location_id: input.target_location_id || null,
    })
    .select("*")
    .single();
  if (error) throw new Error("Failed to save hotspot.");
  return data as TourHotspot;
}

export async function deleteTourHotspot(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tour_hotspots").delete().eq("id", id);
  if (error) throw new Error("Failed to delete hotspot.");
}

/* ============================================================================
   Product 3D & AR Assets + Verified Physical Dimensions
   ========================================================================== */
export async function getProduct3DAssets(options?: {
  includeUnpublished?: boolean;
}): Promise<Product3DAsset[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("product_3d_assets")
      .select("*")
      .order("product_slug", { ascending: true });
    if (error || !data) return [];
    const list = data as Product3DAsset[];
    if (options?.includeUnpublished) return list;
    return list.filter((a) => a.is_published !== false);
  } catch {
    return [];
  }
}

export async function saveProduct3DAsset(
  input: Product3DAssetInput
): Promise<Product3DAsset> {
  const supabase = await createSupabaseServerClient();
  // Enforce safety rule: AR can only be enabled if a real GLB or USDZ model exists AND verified dims exist
  const hasAnyDim = Boolean(
    input.height_cm || input.width_cm || input.depth_cm || input.diameter_cm
  );
  const canEnableAr = Boolean(
    input.ar_enabled && hasAnyDim && (input.glb_url || input.usdz_url)
  );
  const { data, error } = await supabase
    .from("product_3d_assets")
    .upsert(
      {
        product_slug: input.product_slug,
        glb_url: input.glb_url || null,
        usdz_url: input.usdz_url || null,
        thumbnail_url: input.thumbnail_url || null,
        height_cm: input.height_cm,
        width_cm: input.width_cm,
        depth_cm: input.depth_cm,
        diameter_cm: input.diameter_cm,
        inner_diameter_cm: input.inner_diameter_cm,
        base_diameter_cm: input.base_diameter_cm,
        wall_thickness_cm: input.wall_thickness_cm,
        seat_height_cm: input.seat_height_cm,
        seat_depth_cm: input.seat_depth_cm,
        panel_height_cm: input.panel_height_cm,
        panel_width_cm: input.panel_width_cm,
        weight_kg: input.weight_kg,
        display_unit: input.display_unit,
        model_scale: input.model_scale,
        rotation_y_deg: input.rotation_y_deg,
        camera_pos_json: input.camera_pos_json ?? null,
        finishes_json: input.finishes_json ?? null,
        hotspots_json: input.hotspots_json ?? null,
        is_verified_model: input.is_verified_model && Boolean(input.glb_url || input.usdz_url),
        is_published: input.is_published,
        ar_enabled: canEnableAr,
        notes: input.notes || null,
      },
      { onConflict: "product_slug" }
    )
    .select("*")
    .single();
  if (error) throw new Error("Failed to save 3D/AR asset.");
  return data as Product3DAsset;
}

/* ============================================================================
   Plan Your Visit Enquiries (PRIVATE — admin only read)
   ========================================================================== */
export async function createVisitEnquiry(input: VisitEnquiryInput): Promise<{ id: string }> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("visit_enquiries")
    .insert({
      full_name: input.full_name,
      mobile: input.mobile,
      preferred_date: input.preferred_date || null,
      preferred_time: input.preferred_time || null,
      products_to_inspect: input.products_to_inspect || null,
      message: input.message || null,
      status: "new",
    })
    .select("id")
    .single();
  if (error) throw new Error("Could not submit visit enquiry.");
  return { id: data.id as string };
}

export async function getVisitEnquiries(): Promise<VisitEnquiry[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("visit_enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data as VisitEnquiry[];
  } catch {
    return [];
  }
}

export async function updateVisitEnquiry(
  id: string,
  patch: { status?: VisitEnquiryStatus; admin_notes?: string | null }
): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("visit_enquiries").update(patch).eq("id", id);
  if (error) throw new Error("Failed to update visit enquiry.");
}

export async function deleteVisitEnquiry(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("visit_enquiries").delete().eq("id", id);
  if (error) throw new Error("Failed to delete visit enquiry.");
}

/* ============================================================================
   Shop Open/Closed Helper re-exported from @/lib/utils/shop-hours
   ========================================================================== */

/* ============================================================================
   Privacy-Conscious Visitor & Feature Analytics (NO PII / NO fingerprinting)
   ========================================================================== */
export async function getShowroomAnalytics(): Promise<ShowroomAnalyticsSummary> {
  const emptySummary: ShowroomAnalyticsSummary = {
    totalEvents: 0,
    dailyViews: 0,
    weeklyViews: 0,
    monthlyViews: 0,
    contactClicks: { call: 0, whatsapp: 0, directions: 0 },
    enquiries: { visit: 0, product: 0 },
    featureUsage: [],
    topProducts: [],
    deviceBreakdown: [],
    conversionRatePct: 0,
  };
  if (!isSupabaseConfigured()) return emptySummary;

  try {
    const supabase = await createSupabaseServerClient();
    const [evRes, enqCountRes, visitCountRes] = await Promise.all([
      supabase
        .from("analytics_events")
        .select("event_type, label, device_type, created_at")
        .order("created_at", { ascending: false })
        .limit(5000),
      supabase.from("enquiries").select("id", { count: "exact", head: true }),
      supabase.from("visit_enquiries").select("id", { count: "exact", head: true }),
    ]);

    const events = (evRes.data ?? []) as Array<{
      event_type: AnalyticsEventType;
      label: string | null;
      device_type: string | null;
      created_at: string;
    }>;

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    let dailyViews = 0;
    let weeklyViews = 0;
    let monthlyViews = 0;
    const contactClicks = { call: 0, whatsapp: 0, directions: 0 };
    const featureMap = new Map<string, number>();
    const productMap = new Map<string, number>();
    const deviceMap = new Map<string, number>();

    for (const ev of events) {
      const ageMs = now - new Date(ev.created_at).getTime();
      if (ev.event_type === "page_view") {
        if (ageMs <= dayMs) dailyViews += 1;
        if (ageMs <= 7 * dayMs) weeklyViews += 1;
        if (ageMs <= 30 * dayMs) monthlyViews += 1;
      }
      if (ev.event_type === "call_click") contactClicks.call += 1;
      if (ev.event_type === "whatsapp_click") contactClicks.whatsapp += 1;
      if (ev.event_type === "directions_click") contactClicks.directions += 1;
      if (ev.event_type === "product_view" && ev.label) {
        productMap.set(ev.label, (productMap.get(ev.label) ?? 0) + 1);
      }
      if (
        [
          "showroom_3d_view",
          "virtual_tour_view",
          "ar_launch",
          "story_view",
          "video_play",
          "garden_studio_use",
          "estimator_use",
        ].includes(ev.event_type)
      ) {
        featureMap.set(ev.event_type, (featureMap.get(ev.event_type) ?? 0) + 1);
      }
      if (ev.device_type) {
        deviceMap.set(ev.device_type, (deviceMap.get(ev.device_type) ?? 0) + 1);
      }
    }

    const productEnquiries = enqCountRes.count ?? 0;
    const visitEnquiries = visitCountRes.count ?? 0;
    const totalEnquiries = productEnquiries + visitEnquiries;

    return {
      totalEvents: events.length,
      dailyViews,
      weeklyViews,
      monthlyViews,
      contactClicks,
      enquiries: { visit: visitEnquiries, product: productEnquiries },
      featureUsage: Array.from(featureMap.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      topProducts: Array.from(productMap.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
      deviceBreakdown: Array.from(deviceMap.entries())
        .map(([device, count]) => ({ device, count }))
        .sort((a, b) => b.count - a.count),
      conversionRatePct:
        monthlyViews > 0
          ? Math.round((totalEnquiries / monthlyViews) * 1000) / 10
          : 0,
    };
  } catch {
    return emptySummary;
  }
}
