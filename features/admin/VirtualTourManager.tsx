"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  deleteTourHotspotAction,
  deleteTourLocationAction,
  saveTourHotspotAction,
  saveTourLocationAction,
} from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { TourLocation } from "@/types/database";

export function VirtualTourManager({ initial }: { initial: TourLocation[] }) {
  const router = useRouter();
  const [locForm, setLocForm] = useState({
    name: "",
    description: "",
    panorama_url: "",
    is_equirectangular: true,
    sort_order: 0,
    is_published: true,
  });
  const [hsForm, setHsForm] = useState({
    location_id: initial[0]?.id ?? "",
    label: "",
    note: "",
    yaw: 0,
    pitch: 0,
    product_slug: "",
    target_location_id: "",
  });
  const [status, setStatus] = useState<string | null>(null);

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveTourLocationAction(locForm);
    if (!res.ok) {
      setStatus(res.error || "Could not save location.");
      return;
    }
    setLocForm({
      name: "",
      description: "",
      panorama_url: "",
      is_equirectangular: true,
      sort_order: 0,
      is_published: true,
    });
    setStatus("Panorama location saved.");
    router.refresh();
  };

  const handleSaveHotspot = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveTourHotspotAction(hsForm);
    if (!res.ok) {
      setStatus(res.error || "Could not save hotspot.");
      return;
    }
    setHsForm({ ...hsForm, label: "", note: "", product_slug: "", target_location_id: "" });
    setStatus("Hotspot saved.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {status ? (
        <p className="rounded-sm border border-border bg-surface px-3 py-2 text-xs text-ink-secondary">
          {status}
        </p>
      ) : null}

      <form
        onSubmit={(e) => void handleSaveLocation(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">
          Upload 360° Panorama Location
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Area name (e.g. Main Display Yard)"
            value={locForm.name}
            onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            placeholder="Short description (optional)"
            value={locForm.description}
            onChange={(e) => setLocForm({ ...locForm, description: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
        </div>
        <ShowroomUploadInput
          label="Equirectangular 360° Image (2:1 ratio JPG/WebP)"
          value={locForm.panorama_url}
          onChange={(url) => setLocForm({ ...locForm, panorama_url: url })}
        />
        <button
          type="submit"
          className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
        >
          Save Location
        </button>
      </form>

      {initial.length > 0 ? (
        <form
          onSubmit={(e) => void handleSaveHotspot(e)}
          className="space-y-4 rounded-sm border border-border bg-surface p-5"
        >
          <h2 className="font-display text-base font-bold text-ink">
            Add Hotspot Pin to Location
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              required
              value={hsForm.location_id}
              onChange={(e) => setHsForm({ ...hsForm, location_id: e.target.value })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            >
              {initial.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Pin label (e.g. Cement Pots)"
              value={hsForm.label}
              onChange={(e) => setHsForm({ ...hsForm, label: e.target.value })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            />
            <input
              placeholder="Product slug (optional)"
              value={hsForm.product_slug}
              onChange={(e) => setHsForm({ ...hsForm, product_slug: e.target.value })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            />
            <input
              type="number"
              placeholder="Yaw (-180 to 180)"
              value={hsForm.yaw}
              onChange={(e) => setHsForm({ ...hsForm, yaw: Number(e.target.value) })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            />
            <input
              type="number"
              placeholder="Pitch (-90 to 90)"
              value={hsForm.pitch}
              onChange={(e) => setHsForm({ ...hsForm, pitch: Number(e.target.value) })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            />
            <select
              value={hsForm.target_location_id}
              onChange={(e) => setHsForm({ ...hsForm, target_location_id: e.target.value })}
              className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
            >
              <option value="">No jump target</option>
              {initial.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  Jump to: {loc.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="min-h-10 rounded-sm bg-charcoal-900 px-4 text-sm font-semibold text-white"
          >
            Add Hotspot
          </button>
        </form>
      ) : null}

      <div className="space-y-3">
        {initial.map((loc) => (
          <div key={loc.id} className="space-y-2 rounded-sm border border-border bg-surface p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm text-ink">{loc.name}</strong>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm("Delete this location and its hotspots?")) return;
                  await deleteTourLocationAction(loc.id);
                  router.refresh();
                }}
                aria-label="Delete location"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {(loc.hotspots ?? []).length > 0 ? (
              <ul className="space-y-1 border-t border-border pt-2">
                {(loc.hotspots ?? []).map((h) => (
                  <li key={h.id} className="flex items-center justify-between gap-2">
                    <span>
                      {h.label} (yaw {h.yaw}°, pitch {h.pitch}°)
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteTourHotspotAction(h.id);
                        router.refresh();
                      }}
                      className="text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-muted">No hotspots attached yet.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
