"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveProduct3DAssetAction } from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { Product, Product3DAsset } from "@/types/database";

const ShowroomCanvas = dynamic(
  () => import("@/features/showroom/ShowroomCanvas").then((m) => m.ShowroomCanvas),
  { ssr: false }
);

export function Assets3DManager({
  products,
  initialAssets,
}: {
  products: Product[];
  initialAssets: Product3DAsset[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    product_slug: products[0]?.slug ?? "",
    glb_url: "",
    usdz_url: "",
    thumbnail_url: "",
    height_cm: "",
    width_cm: "",
    depth_cm: "",
    diameter_cm: "",
    inner_diameter_cm: "",
    base_diameter_cm: "",
    wall_thickness_cm: "",
    seat_height_cm: "",
    seat_depth_cm: "",
    panel_height_cm: "",
    panel_width_cm: "",
    weight_kg: "",
    display_unit: "cm" as "cm" | "mm" | "in" | "ft",
    model_scale: "1",
    rotation_y_deg: "0",
    hotspots_json_text: "",
    finishes_json_text: "",
    is_verified_model: false,
    is_published: true,
    ar_enabled: false,
    notes: "",
  });
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadExisting = (slug: string) => {
    const match = initialAssets.find((a) => a.product_slug === slug);
    setForm({
      product_slug: slug,
      glb_url: match?.glb_url ?? "",
      usdz_url: match?.usdz_url ?? "",
      thumbnail_url: match?.thumbnail_url ?? "",
      height_cm: match?.height_cm ? String(match.height_cm) : "",
      width_cm: match?.width_cm ? String(match.width_cm) : "",
      depth_cm: match?.depth_cm ? String(match.depth_cm) : "",
      diameter_cm: match?.diameter_cm ? String(match.diameter_cm) : "",
      inner_diameter_cm: match?.inner_diameter_cm ? String(match.inner_diameter_cm) : "",
      base_diameter_cm: match?.base_diameter_cm ? String(match.base_diameter_cm) : "",
      wall_thickness_cm: match?.wall_thickness_cm ? String(match.wall_thickness_cm) : "",
      seat_height_cm: match?.seat_height_cm ? String(match.seat_height_cm) : "",
      seat_depth_cm: match?.seat_depth_cm ? String(match.seat_depth_cm) : "",
      panel_height_cm: match?.panel_height_cm ? String(match.panel_height_cm) : "",
      panel_width_cm: match?.panel_width_cm ? String(match.panel_width_cm) : "",
      weight_kg: match?.weight_kg ? String(match.weight_kg) : "",
      display_unit: match?.display_unit ?? "cm",
      model_scale: String(match?.model_scale ?? 1),
      rotation_y_deg: String(match?.rotation_y_deg ?? 0),
      hotspots_json_text: match?.hotspots_json ? JSON.stringify(match.hotspots_json, null, 2) : "",
      finishes_json_text: match?.finishes_json ? JSON.stringify(match.finishes_json, null, 2) : "",
      is_verified_model: Boolean(match?.is_verified_model),
      is_published: match?.is_published !== false,
      ar_enabled: Boolean(match?.ar_enabled),
      notes: match?.notes ?? "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    let parsedHotspots = null;
    let parsedFinishes = null;
    try {
      if (form.hotspots_json_text.trim()) parsedHotspots = JSON.parse(form.hotspots_json_text);
      if (form.finishes_json_text.trim()) parsedFinishes = JSON.parse(form.finishes_json_text);
    } catch {
      setSaving(false);
      setStatus("Invalid JSON in Hotspots or Finishes field.");
      return;
    }

    const res = await saveProduct3DAssetAction({
      product_slug: form.product_slug,
      glb_url: form.glb_url,
      usdz_url: form.usdz_url,
      thumbnail_url: form.thumbnail_url,
      height_cm: form.height_cm,
      width_cm: form.width_cm,
      depth_cm: form.depth_cm,
      diameter_cm: form.diameter_cm,
      inner_diameter_cm: form.inner_diameter_cm,
      base_diameter_cm: form.base_diameter_cm,
      wall_thickness_cm: form.wall_thickness_cm,
      seat_height_cm: form.seat_height_cm,
      seat_depth_cm: form.seat_depth_cm,
      panel_height_cm: form.panel_height_cm,
      panel_width_cm: form.panel_width_cm,
      weight_kg: form.weight_kg,
      display_unit: form.display_unit,
      model_scale: Number(form.model_scale) || 1,
      rotation_y_deg: Number(form.rotation_y_deg) || 0,
      hotspots_json: parsedHotspots,
      finishes_json: parsedFinishes,
      is_verified_model: form.is_verified_model,
      is_published: form.is_published,
      ar_enabled: form.ar_enabled,
      notes: form.notes,
    });
    setSaving(false);
    setStatus(res.ok ? "3D configurator asset saved!" : res.error || "Save failed.");
    if (res.ok) router.refresh();
  };

  const hasModel = Boolean(form.glb_url || form.usdz_url);
  const hasDim = Boolean(form.height_cm || form.width_cm || form.depth_cm || form.diameter_cm);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-sm border border-border bg-surface p-5 lg:col-span-7"
        >
          <h2 className="font-display text-base font-bold text-ink">
            Configure 3D / AR Asset &amp; Verified Measurements
          </h2>
          <select
            required
            value={form.product_slug}
            onChange={(e) => loadExisting(e.target.value)}
            className="min-h-10 w-full rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          >
            {products.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name} ({p.slug})
              </option>
            ))}
          </select>

          <ShowroomUploadInput
            label="GLB / GLTF 3D Model (.glb/.gltf, max 25 MB)"
            value={form.glb_url}
            accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
            onChange={(url) => setForm({ ...form, glb_url: url })}
          />
          <ShowroomUploadInput
            label="iOS USDZ AR Model (.usdz, optional)"
            value={form.usdz_url}
            accept=".usdz,model/vnd.usdz+zip"
            onChange={(url) => setForm({ ...form, usdz_url: url })}
          />
          <ShowroomUploadInput
            label="Preview Thumbnail (optional)"
            value={form.thumbnail_url}
            onChange={(url) => setForm({ ...form, thumbnail_url: url })}
          />

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              ["height_cm", "Height (cm)"],
              ["width_cm", "Width (cm)"],
              ["depth_cm", "Depth (cm)"],
              ["diameter_cm", "Outer Dia (cm)"],
              ["inner_diameter_cm", "Inner Dia (cm)"],
              ["base_diameter_cm", "Base Dia (cm)"],
              ["wall_thickness_cm", "Wall Thick (cm)"],
              ["seat_height_cm", "Seat Ht (cm)"],
              ["seat_depth_cm", "Seat Depth (cm)"],
              ["panel_height_cm", "Panel Ht (cm)"],
              ["panel_width_cm", "Panel Wd (cm)"],
              ["weight_kg", "Weight (kg)"],
            ].map(([key, label]) => (
              <input
                key={key}
                type="number"
                step="0.1"
                min={0}
                placeholder={label}
                value={form[key as keyof typeof form] as string}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="min-h-9 rounded-sm border border-border-strong bg-canvas px-2.5 text-xs"
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <label>
              Default Unit
              <select
                value={form.display_unit}
                onChange={(e) => setForm({ ...form, display_unit: e.target.value as "cm" | "mm" | "in" | "ft" })}
                className="mt-1 min-h-9 w-full rounded-sm border border-border-strong bg-canvas px-2"
              >
                <option value="cm">cm</option>
                <option value="mm">mm</option>
                <option value="in">in</option>
                <option value="ft">ft</option>
              </select>
            </label>
            <label>
              Model Scale
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="10"
                value={form.model_scale}
                onChange={(e) => setForm({ ...form, model_scale: e.target.value })}
                className="mt-1 min-h-9 w-full rounded-sm border border-border-strong bg-canvas px-2"
              />
            </label>
            <label>
              Rotation Y (°)
              <input
                type="number"
                step="15"
                min="-360"
                max="360"
                value={form.rotation_y_deg}
                onChange={(e) => setForm({ ...form, rotation_y_deg: e.target.value })}
                className="mt-1 min-h-9 w-full rounded-sm border border-border-strong bg-canvas px-2"
              />
            </label>
          </div>

          <textarea
            rows={3}
            placeholder='Optional Hotspots JSON: [{"id":"rim","title":"Rim","description":"Details","position":[0.2,0.5,0]}]'
            value={form.hotspots_json_text}
            onChange={(e) => setForm({ ...form, hotspots_json_text: e.target.value })}
            className="w-full rounded-sm border border-border-strong bg-canvas p-2.5 font-mono text-[11px]"
          />

          <textarea
            rows={2}
            placeholder='Optional Finishes JSON: [{"id":"red","label":"Terracotta Red","hex":"#B84933"}]'
            value={form.finishes_json_text}
            onChange={(e) => setForm({ ...form, finishes_json_text: e.target.value })}
            className="w-full rounded-sm border border-border-strong bg-canvas p-2.5 font-mono text-[11px]"
          />

          <div className="flex flex-col gap-1.5 text-xs">
            <label className="inline-flex items-center gap-2 font-medium text-ink">
              <input
                type="checkbox"
                disabled={!hasModel}
                checked={form.is_verified_model && hasModel}
                onChange={(e) => setForm({ ...form, is_verified_model: e.target.checked })}
              />
              Mark as Owner-Verified 3D Model (requires GLB/USDZ file)
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-ink">
              <input
                type="checkbox"
                disabled={!hasModel || !hasDim}
                checked={form.ar_enabled && hasModel && hasDim}
                onChange={(e) => setForm({ ...form, ar_enabled: e.target.checked })}
              />
              Enable AR placement (locked off until model file + verified dimensions exist)
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-ink">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              Published in Public Showroom
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
            >
              {saving ? "Saving…" : "Save 3D/AR Record"}
            </button>
            {status ? <span className="text-xs text-ink-secondary">{status}</span> : null}
          </div>
        </form>

        {/* Live 3D Model Preview Before Publishing */}
        <div className="space-y-2 rounded-sm border border-border bg-surface p-4 lg:col-span-5">
          <h3 className="font-display text-sm font-bold text-ink">
            Live Preview Before Publishing
          </h3>
          <div className="h-72 overflow-hidden rounded-sm border border-border-strong bg-surface-muted lg:h-96">
            <ShowroomCanvas
              instanceId="admin-preview"
              kind="spiral-pot"
              color="#B84933"
              quality="low"
              autoRotate={false}
              asset={
                hasModel
                  ? ({
                      id: "preview",
                      product_slug: form.product_slug,
                      glb_url: form.glb_url || null,
                      usdz_url: form.usdz_url || null,
                      thumbnail_url: null,
                      height_cm: form.height_cm ? Number(form.height_cm) : null,
                      width_cm: form.width_cm ? Number(form.width_cm) : null,
                      depth_cm: form.depth_cm ? Number(form.depth_cm) : null,
                      diameter_cm: form.diameter_cm ? Number(form.diameter_cm) : null,
                      weight_kg: null,
                      model_scale: Number(form.model_scale) || 1,
                      rotation_y_deg: Number(form.rotation_y_deg) || 0,
                      ar_enabled: false,
                      notes: null,
                      created_at: "",
                      updated_at: "",
                    } as Product3DAsset)
                  : null
              }
              fallback={<p className="p-4 text-center text-xs text-ink-muted">WebGL preview unavailable.</p>}
            />
          </div>
          <p className="text-[11px] text-ink-muted">
            {form.glb_url
              ? "Showing your GLB/GLTF model with current scale and Y-rotation."
              : "Upload a .glb/.gltf model to preview it live before publishing."}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {initialAssets.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface p-3.5 text-xs">
            <div>
              <strong className="text-ink">{a.product_slug}</strong>
              <p className="text-ink-muted">
                GLB: {a.glb_url ? "Yes" : "—"} · USDZ: {a.usdz_url ? "Yes" : "—"} · Verified:{" "}
                <strong>{a.is_verified_model ? "Yes" : "No"}</strong> · AR:{" "}
                <strong className={a.ar_enabled ? "text-emerald-700" : "text-ink-muted"}>
                  {a.ar_enabled ? "Enabled" : "Off"}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadExisting(a.product_slug)}
              className="text-accent-accessible hover:underline"
            >
              Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
