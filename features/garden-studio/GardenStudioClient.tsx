"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Download,
  ImagePlus,
  LayoutGrid,
  MessageCircle,
  Plus,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
} from "lucide-react";

const Garden3DScene = dynamic(
  () => import("./Garden3DScene").then((m) => m.Garden3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-96 items-center justify-center rounded-sm border border-border bg-surface text-sm text-ink-muted">
        Loading 3D garden preview…
      </div>
    ),
  }
);
import { buttonClasses } from "@/components/ui/Button";
import { trackShowroomEvent } from "@/components/ui/AnalyticsPing";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/database";

type BackdropId = "garden" | "courtyard" | "entrance" | "seating" | "custom";

interface CanvasItem {
  uid: string;
  productId: string;
  name: string;
  imageUrl: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

const BACKDROPS: Array<{ id: Exclude<BackdropId, "custom">; label: string; sky: string; ground: string; horizon: number }> = [
  { id: "garden", label: "Garden (Illustrative)", sky: "#CFE4EC", ground: "#6E8E5A", horizon: 0.56 },
  { id: "courtyard", label: "Courtyard (Illustrative)", sky: "#E7DFD2", ground: "#B9AEA0", horizon: 0.52 },
  { id: "entrance", label: "Bungalow Entrance", sky: "#DFE5EA", ground: "#9DA0A2", horizon: 0.54 },
  { id: "seating", label: "Outdoor Seating", sky: "#E4ECE5", ground: "#8C9878", horizon: 0.58 },
];

const CANVAS_W = 900;
const CANVAS_H = 520;

export function GardenStudioClient({
  products,
  whatsappNumber,
}: {
  products: Product[];
  whatsappNumber: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const customPhotoRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{ uid: string; dx: number; dy: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nextUidRef = useRef(1);

  const [studioMode, setStudioMode] = useState<"2d" | "3d">("2d");
  const [backdrop, setBackdrop] = useState<BackdropId>("garden");
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [history, setHistory] = useState<CanvasItem[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const pushItems = useCallback(
    (next: CanvasItem[]) => {
      const sliced = history.slice(0, historyIndex + 1);
      const updated = [...sliced, next];
      setHistory(updated);
      setHistoryIndex(updated.length - 1);
      setItems(next);
    },
    [history, historyIndex]
  );

  // Load images lazily into memory for canvas rendering
  const loadProductImage = useCallback((url: string): Promise<HTMLImageElement | null> => {
    const cached = imageCacheRef.current.get(url);
    if (cached && cached.complete) return Promise.resolve(cached);
    return new Promise((resolve) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        imageCacheRef.current.set(url, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }, []);

  // Draw scene onto 2D canvas
  const renderScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Draw backdrop (illustrative preset or user's local photo)
    if (backdrop === "custom" && customPhotoRef.current?.complete) {
      const img = customPhotoRef.current;
      const ratio = Math.max(CANVAS_W / img.width, CANVAS_H / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, (CANVAS_W - dw) / 2, (CANVAS_H - dh) / 2, dw, dh);
    } else {
      const preset = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];
      const splitY = Math.round(CANVAS_H * preset.horizon);

      // Sky / wall background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, splitY);
      skyGrad.addColorStop(0, preset.sky);
      skyGrad.addColorStop(1, "#F4F2ED");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, splitY);

      // Ground plane
      const groundGrad = ctx.createLinearGradient(0, splitY, 0, CANVAS_H);
      groundGrad.addColorStop(0, preset.ground);
      groundGrad.addColorStop(1, "#5A5A56");
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, splitY, CANVAS_W, CANVAS_H - splitY);

      // Subtle horizon line + architectural wall accent
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(CANVAS_W, splitY);
      ctx.stroke();

      // Subtle illustrative paving grid for depth cue
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const y = splitY + ((CANVAS_H - splitY) / 6) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.stroke();
      }
    }

    // Draw placed product cutouts
    for (const item of items) {
      const img = imageCacheRef.current.get(item.imageUrl);
      const size = 110 * item.scale;
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate((item.rotation * Math.PI) / 180);

      // Contact shadow
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(0, size * 0.42, size * 0.42, size * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      if (img && img.complete) {
        const aspect = img.width / Math.max(1, img.height);
        const w = aspect >= 1 ? size : size * aspect;
        const h = aspect >= 1 ? size / aspect : size;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = "#C64B2B";
        ctx.fillRect(-size / 2, -size / 2, size, size);
      }

      if (item.uid === selectedUid) {
        ctx.strokeStyle = "#C64B2B";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(-size * 0.56, -size * 0.56, size * 1.12, size * 1.12);
      }
      ctx.restore();
    }

    // Clear illustrative watermark footer
    ctx.fillStyle = "rgba(23,25,28,0.72)";
    ctx.fillRect(0, CANVAS_H - 28, CANVAS_W, 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(
      "ILLUSTRATIVE LAYOUT PREVIEW — Not to scale. Visit Trilochan RCC, Boisar East for actual sizes & finish.",
      14,
      CANVAS_H - 10
    );
  }, [backdrop, items, selectedUid]);

  useEffect(() => {
    renderScene();
  }, [renderScene]);

  // Revoke object URL on unmount / change to avoid memory leaks
  useEffect(() => {
    return () => {
      if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    };
  }, [customPhotoUrl]);

  const handleUploadPhoto = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    const localUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      customPhotoRef.current = img;
      setCustomPhotoUrl(localUrl);
      setBackdrop("custom");
      renderScene();
    };
    img.src = localUrl;
  };

  const handleAddProduct = async (product: Product) => {
    const imgObj = product.images.find((i) => i.is_primary) ?? product.images[0];
    if (!imgObj?.url) return;
    await loadProductImage(imgObj.url);
    const offset = (items.length % 5) * 32;
    const uidNum = nextUidRef.current++;
    const newItem: CanvasItem = {
      uid: `${product.id}-${uidNum}`,
      productId: product.id,
      name: product.name,
      imageUrl: imgObj.url,
      x: CANVAS_W / 2 - 60 + offset,
      y: CANVAS_H * 0.68 + (items.length % 3) * 14,
      scale: 1,
      rotation: 0,
    };
    pushItems([...items, newItem]);
    setSelectedUid(newItem.uid);
    trackShowroomEvent("garden_studio_use", "/garden-studio", product.name);
  };

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      const half = 58 * it.scale;
      if (Math.abs(pt.x - it.x) <= half && Math.abs(pt.y - it.y) <= half) {
        setSelectedUid(it.uid);
        dragStateRef.current = { uid: it.uid, dx: pt.x - it.x, dy: pt.y - it.y };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    setSelectedUid(null);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const { uid, dx, dy } = dragStateRef.current;
    setItems((prev) =>
      prev.map((it) =>
        it.uid === uid
          ? {
              ...it,
              x: Math.max(40, Math.min(CANVAS_W - 40, pt.x - dx)),
              y: Math.max(60, Math.min(CANVAS_H - 45, pt.y - dy)),
            }
          : it
      )
    );
  };

  const onPointerUp = () => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    pushItems(items);
  };

  const selectedItem = items.find((i) => i.uid === selectedUid) ?? null;

  const updateSelected = (patch: Partial<Pick<CanvasItem, "scale" | "rotation">>) => {
    if (!selectedUid) return;
    pushItems(items.map((it) => (it.uid === selectedUid ? { ...it, ...patch } : it)));
  };

  const removeSelected = () => {
    if (!selectedUid) return;
    pushItems(items.filter((it) => it.uid !== selectedUid));
    setSelectedUid(null);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const idx = historyIndex - 1;
    setHistoryIndex(idx);
    setItems(history[idx]);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const idx = historyIndex + 1;
    setHistoryIndex(idx);
    setItems(history[idx]);
  };

  const handleReset = () => {
    pushItems([]);
    setSelectedUid(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSelectedUid(null);
    requestAnimationFrame(() => {
      renderScene();
      const link = document.createElement("a");
      link.download = "trilochan-rcc-garden-preview.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  };

  // Group counts for WhatsApp enquiry
  const summaryMap = new Map<string, number>();
  for (const it of items) {
    summaryMap.set(it.name, (summaryMap.get(it.name) ?? 0) + 1);
  }
  const summaryLines = Array.from(summaryMap.entries()).map(
    ([name, count]) => `- ${name} × ${count}`
  );
  const waHref = buildWhatsAppUrl(
    `Hello Trilochan RCC,\n\nI planned a garden layout on your website and want to check these products in person:\n${summaryLines.join("\n")}\n\nPlease share availability.`,
    whatsappNumber
  );

  return (
    <div className="space-y-6">
      {/* 2D Fast Fallback / Optional 3D Garden Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-3">
        <div className="inline-flex rounded-sm border border-border-strong bg-canvas p-0.5">
          <button
            type="button"
            onClick={() => setStudioMode("2d")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold",
              studioMode === "2d" ? "bg-charcoal-900 text-white" : "text-ink-secondary"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            2D Photo Canvas
          </button>
          <button
            type="button"
            onClick={() => setStudioMode("3d")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-semibold",
              studioMode === "3d" ? "bg-charcoal-900 text-white" : "text-ink-secondary"
            )}
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            3D Garden Preview
          </button>
        </div>
        <p className="text-xs text-ink-muted">
          2D mode is instant on every phone; switch to 3D for rotating previews.
        </p>
      </div>

      {studioMode === "3d" ? <Garden3DScene /> : null}

      <div className={cn("space-y-6", studioMode === "3d" && "hidden")}>
      <div className="rounded-sm border border-border bg-surface p-4 text-xs leading-5 text-ink-secondary">
        <strong className="text-ink">Illustrative Planning Canvas:</strong>{" "}
        Any space photograph you upload stays strictly inside your browser — it is
        never uploaded to our server. This tool is for rough visual ideas only, not
        professional landscaping or architectural engineering.
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Canvas Editor */}
        <div className="space-y-3 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdrop(b.id)}
                  className={cn(
                    "min-h-9 rounded-sm border px-2.5 text-xs font-medium",
                    backdrop === b.id
                      ? "border-charcoal-900 bg-charcoal-900 text-white"
                      : "border-border-strong bg-surface text-ink-secondary hover:border-ink"
                  )}
                >
                  {b.label}
                </button>
              ))}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadPhoto(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-semibold",
                  backdrop === "custom"
                    ? "border-accent-accessible bg-accent-soft text-accent-accessible"
                    : "border-border-strong bg-surface text-ink hover:border-ink"
                )}
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Upload Your Space
              </button>
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                aria-label="Undo"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                aria-label="Redo"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-surface disabled:opacity-40"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-9 rounded-sm border border-border-strong bg-surface px-2.5 text-xs font-medium text-ink hover:border-ink"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-sm border border-border-strong bg-surface shadow-sm">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              className="aspect-[900/520] w-full cursor-grab touch-none active:cursor-grabbing"
            />
          </div>

          {/* Selected item transform controls */}
          {selectedItem ? (
            <div className="flex flex-wrap items-center gap-4 rounded-sm border border-border bg-surface p-3.5 text-xs">
              <strong className="text-ink">{selectedItem.name}</strong>
              <label className="flex items-center gap-2">
                <span className="text-ink-muted">Size</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.1}
                  step={0.1}
                  value={selectedItem.scale}
                  onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                  className="accent-accent-accessible"
                />
              </label>
              <button
                type="button"
                onClick={() => updateSelected({ rotation: (selectedItem.rotation + 15) % 360 })}
                className="inline-flex min-h-8 items-center gap-1 rounded-sm border border-border-strong px-2.5 font-medium"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate
              </button>
              <button
                type="button"
                onClick={removeSelected}
                className="inline-flex min-h-8 items-center gap-1 rounded-sm border border-red-300 px-2.5 font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">
              Tap products on the right to add them, then drag to arrange.
            </p>
          )}
        </div>

        {/* Product Picker & Summary */}
        <aside className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-4 lg:col-span-4">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Add Real Products
            </h2>
            <div className="mt-3 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1">
              {products.map((p) => {
                const img = p.images.find((i) => i.is_primary) ?? p.images[0];
                if (!img?.url) return null;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => void handleAddProduct(p)}
                    className="group flex flex-col overflow-hidden rounded-sm border border-border bg-canvas text-left hover:border-accent-accessible"
                  >
                    <div className="relative aspect-[4/3] w-full bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-charcoal-900/85 text-white">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <span className="line-clamp-2 p-2 text-[11px] font-semibold text-ink">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              Selected Products ({items.length})
            </h3>
            {summaryLines.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">No items placed yet.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs text-ink-secondary">
                {Array.from(summaryMap.entries()).map(([name, count]) => (
                  <li key={name} className="flex justify-between gap-2">
                    <span className="truncate">{name}</span>
                    <strong className="shrink-0 text-ink">× {count}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto space-y-2">
            <button
              type="button"
              onClick={handleDownload}
              className={buttonClasses({
                variant: "outline",
                size: "md",
                className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
              })}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Layout PNG
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "primary",
                size: "md",
                className: "min-h-11 w-full font-sans text-xs tracking-normal normal-case",
              })}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Share List on WhatsApp
            </a>
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}
