"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveProduct3DAssetAction } from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { Product, Product3DAsset } from "@/types/database";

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
    weight_kg: "",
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
      weight_kg: match?.weight_kg ? String(match.weight_kg) : "",
      ar_enabled: Boolean(match?.ar_enabled),
      notes: match?.notes ?? "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await saveProduct3DAssetAction(form);
    setSaving(false);
    setStatus(res.ok ? "3D/AR asset & verified dimensions saved." : res.error || "Save failed.");
    if (res.ok) router.refresh();
  };

  const hasModel = Boolean(form.glb_url || form.usdz_url);

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">
          Link 3D/AR Model &amp; Verified Physical Dimensions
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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <input
            type="number"
            step="0.1"
            min={0}
            placeholder="Height (cm)"
            value={form.height_cm}
            onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            type="number"
            step="0.1"
            min={0}
            placeholder="Width (cm)"
            value={form.width_cm}
            onChange={(e) => setForm({ ...form, width_cm: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            type="number"
            step="0.1"
            min={0}
            placeholder="Depth (cm)"
            value={form.depth_cm}
            onChange={(e) => setForm({ ...form, depth_cm: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            type="number"
            step="0.1"
            min={0}
            placeholder="Diameter (cm)"
            value={form.diameter_cm}
            onChange={(e) => setForm({ ...form, diameter_cm: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            type="number"
            step="0.1"
            min={0}
            placeholder="Weight (kg)"
            value={form.weight_kg}
            onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink">
          <input
            type="checkbox"
            disabled={!hasModel}
            checked={form.ar_enabled && hasModel}
            onChange={(e) => setForm({ ...form, ar_enabled: e.target.checked })}
          />
          Enable AR placement (locked off until a real GLB or USDZ model is attached)
        </label>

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

      <div className="space-y-2">
        {initialAssets.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface p-3.5 text-xs">
            <div>
              <strong className="text-ink">{a.product_slug}</strong>
              <p className="text-ink-muted">
                GLB: {a.glb_url ? "Yes" : "—"} · USDZ: {a.usdz_url ? "Yes" : "—"} · AR:{" "}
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
