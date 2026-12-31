"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Camera, Box } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  formatDimension,
  formatWeightKg,
  getDimensionLabel,
  type DimensionUnit,
} from "@/lib/utils/units";
import type { Locale, Product3DAsset } from "@/types/database";
import type { CameraSyncState } from "./ShowroomCanvas";
import {
  SHOWROOM_ITEMS,
  type ShowroomEnvironment,
  type ShowroomModelKind,
} from "./showroom-catalog";

const ShowroomCanvas = dynamic(
  () => import("./ShowroomCanvas").then((m) => m.ShowroomCanvas),
  { ssr: false }
);

export function ShowroomComparePanel({
  assets,
  environment,
  unit,
  locale,
  defaultKind,
}: {
  assets: Product3DAsset[];
  environment: ShowroomEnvironment;
  unit: DimensionUnit;
  locale: Locale;
  defaultKind: ShowroomModelKind;
}) {
  const [selectedIds, setSelectedIds] = useState<ShowroomModelKind[]>([
    defaultKind,
    defaultKind === "bench" ? "spiral-pot" : "bench",
  ]);
  const [showPhotos, setShowPhotos] = useState(false);
  const [syncState, setSyncState] = useState<CameraSyncState | null>(null);

  const updateSlot = (slotIdx: number, nextId: ShowroomModelKind) => {
    setSelectedIds((prev) => prev.map((id, i) => (i === slotIdx ? nextId : id)));
  };

  const addThird = () => {
    if (selectedIds.length >= 3) return;
    const candidate =
      SHOWROOM_ITEMS.find((i) => !selectedIds.includes(i.id))?.id ?? "jali";
    setSelectedIds((prev) => [...prev, candidate]);
  };

  const removeThird = () => {
    setSelectedIds((prev) => prev.slice(0, 2));
  };

  const items = selectedIds.map(
    (id) => SHOWROOM_ITEMS.find((i) => i.id === id) ?? SHOWROOM_ITEMS[0]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface p-3 text-xs">
        <p className="text-ink-secondary">
          Drag any 3D pane to rotate — all panes stay <strong>camera-synchronized</strong>.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPhotos((v) => !v)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-border-strong bg-canvas px-3 font-semibold text-ink hover:border-ink"
          >
            {showPhotos ? <Box className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
            {showPhotos ? "Show 3D Models" : "Compare Real Photos"}
          </button>
          {selectedIds.length < 3 ? (
            <button
              type="button"
              onClick={addThird}
              className="min-h-9 rounded-sm bg-charcoal-900 px-3 font-semibold text-white"
            >
              + Add 3rd Product
            </button>
          ) : (
            <button
              type="button"
              onClick={removeThird}
              className="min-h-9 rounded-sm border border-border-strong bg-canvas px-3 font-medium text-ink"
            >
              Show 2 Only
            </button>
          )}
        </div>
      </div>

      <div
        className={`grid gap-4 ${
          items.length === 3 ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1 md:grid-cols-2"
        }`}
      >
        {items.map((item, idx) => {
          const asset = assets.find((a) => a.product_slug === item.productSlug) ?? null;
          const finish = item.finishes[0];
          const dimRows = [
            { label: getDimensionLabel("height_cm", locale), val: formatDimension(asset?.height_cm, unit) },
            { label: getDimensionLabel("width_cm", locale), val: formatDimension(asset?.width_cm, unit) },
            { label: getDimensionLabel("depth_cm", locale), val: formatDimension(asset?.depth_cm, unit) },
            { label: getDimensionLabel("diameter_cm", locale), val: formatDimension(asset?.diameter_cm, unit) },
            { label: "Weight", val: formatWeightKg(asset?.weight_kg) },
          ].filter((r) => Boolean(r.val));

          return (
            <div
              key={`${idx}-${item.id}`}
              className="flex flex-col overflow-hidden rounded-sm border border-border-strong bg-surface"
            >
              <div className="border-b border-border p-2.5">
                <select
                  aria-label={`Compare product ${idx + 1}`}
                  value={item.id}
                  onChange={(e) => updateSlot(idx, e.target.value as ShowroomModelKind)}
                  className="min-h-9 w-full rounded-sm border border-border-strong bg-canvas px-2 text-xs font-semibold text-ink"
                >
                  {SHOWROOM_ITEMS.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative h-64 w-full bg-surface-muted sm:h-72">
                {showPhotos ? (
                  <SafeImage
                    src={item.realPhotoUrl}
                    alt={item.realPhotoAlt}
                    fill
                    sizes="33vw"
                    className="object-contain p-2"
                  />
                ) : (
                  <ShowroomCanvas
                    instanceId={`cmp-${idx}`}
                    kind={item.id}
                    color={finish.hex}
                    trimColor={finish.trimHex}
                    environment={environment}
                    quality="low"
                    autoRotate={false}
                    asset={asset}
                    nominalHeightM={item.nominalHeightM}
                    nominalWidthM={item.nominalWidthM}
                    nominalDepthM={item.nominalDepthM}
                    enablePan={false}
                    syncState={syncState}
                    onSyncChange={setSyncState}
                    fallback={
                      <SafeImage
                        src={item.realPhotoUrl}
                        alt={item.realPhotoAlt}
                        fill
                        sizes="33vw"
                        className="object-contain p-2"
                      />
                    }
                  />
                )}
              </div>

              <div className="space-y-2 p-3 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-accessible">
                  {asset?.is_verified_model ? "Verified 3D Model" : "Procedural Preview (Illustrative)"}
                </p>
                {dimRows.length > 0 ? (
                  <ul className="space-y-1">
                    {dimRows.map((row) => (
                      <li key={row.label} className="flex justify-between gap-2 border-b border-border pb-1">
                        <span className="text-ink-muted">{row.label}</span>
                        <strong className="text-ink">{row.val}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink-muted">Contact owner for exact measurements.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
