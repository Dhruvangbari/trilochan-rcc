"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Download, Plus, RotateCw, Trash2 } from "lucide-react";
import { ShowroomModelMesh } from "@/features/showroom/ShowroomModels";
import type { ShowroomModelKind } from "@/features/showroom/showroom-catalog";

interface Placed3DItem {
  uid: number;
  kind: ShowroomModelKind;
  label: string;
  color: string;
  x: number;
  z: number;
  rotY: number;
}

const GARDEN_PALETTE: Array<{ kind: ShowroomModelKind; label: string; color: string }> = [
  { kind: "spiral-pot", label: "Spiral Pot", color: "#B84933" },
  { kind: "pedestal", label: "Pedestal Urn", color: "#BA432F" },
  { kind: "bowl", label: "Bowl Planter", color: "#B94731" },
  { kind: "rectangular", label: "Trough Planter", color: "#B54832" },
  { kind: "bench", label: "Garden Bench", color: "#B83D2D" },
  { kind: "bench-armrest", label: "Armrest Bench", color: "#2E6299" },
  { kind: "jali", label: "Cement Jali", color: "#989C9F" },
];

export function Garden3DScene() {
  const captureRef = useRef<(() => string | null) | null>(null);
  const nextUid = useRef(3);
  const [placed, setPlaced] = useState<Placed3DItem[]>([
    { uid: 1, kind: "bench", label: "Garden Bench", color: "#B83D2D", x: 0, z: -0.6, rotY: 0 },
    { uid: 2, kind: "spiral-pot", label: "Spiral Pot", color: "#B84933", x: -1.35, z: -0.2, rotY: 0 },
  ]);
  const [selectedUid, setSelectedUid] = useState<number | null>(1);

  const addItem = (entry: (typeof GARDEN_PALETTE)[number]) => {
    const id = nextUid.current++;
    const x = ((placed.length % 4) - 1.5) * 0.9;
    const z = placed.length >= 4 ? 0.75 : 0.1;
    setPlaced((prev) => [...prev, { uid: id, kind: entry.kind, label: entry.label, color: entry.color, x, z, rotY: 0 }]);
    setSelectedUid(id);
  };

  const selected = placed.find((p) => p.uid === selectedUid) ?? null;

  const updateSelected = (patch: Partial<Pick<Placed3DItem, "x" | "z" | "rotY">>) => {
    if (selectedUid === null) return;
    setPlaced((prev) => prev.map((it) => (it.uid === selectedUid ? { ...it, ...patch } : it)));
  };

  const removeSelected = () => {
    if (selectedUid === null) return;
    setPlaced((prev) => prev.filter((it) => it.uid !== selectedUid));
    setSelectedUid(null);
  };

  const downloadPng = () => {
    const url = captureRef.current?.();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = "trilochan-rcc-garden-3d-preview.png";
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-border bg-surface p-3 text-xs text-ink-secondary">
        <strong className="text-ink">Illustrative 3D Garden Preview:</strong>{" "}
        Uses procedural preview models at approximate proportions. Not a professional landscape design or exact scale plan.
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded-sm border border-border-strong bg-[#DCE7DB] lg:col-span-8">
          <div className="h-[420px] w-full sm:h-[480px]">
            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [3.2, 2.5, 4.2], fov: 40 }}
              gl={{ preserveDrawingBuffer: true, antialias: true }}
              onCreated={({ gl }) => {
                captureRef.current = () => {
                  try {
                    return gl.domElement.toDataURL("image/png");
                  } catch {
                    return null;
                  }
                };
              }}
            >
              <color attach="background" args={["#DCE7DB"]} />
              <hemisphereLight args={["#EFF7FF", "#5B6F4B", 1.0]} />
              <directionalLight position={[5, 8, 5]} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} />

              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[18, 18]} />
                <meshStandardMaterial color="#6D865B" roughness={0.98} />
              </mesh>

              {/* Subtle illustrative walkway slab */}
              <mesh position={[0, 0.005, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[4.4, 2.2]} />
                <meshStandardMaterial color="#C8C2B7" roughness={0.95} />
              </mesh>

              <Suspense fallback={null}>
                {placed.map((it) => (
                  <group
                    key={it.uid}
                    position={[it.x, 0, it.z]}
                    rotation={[0, it.rotY, 0]}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedUid(it.uid);
                    }}
                  >
                    <ShowroomModelMesh
                      kind={it.kind}
                      color={it.color}
                      trimColor={it.kind === "pedestal" ? "#E3B842" : "#CFCAC0"}
                      autoRotate={false}
                      quality="low"
                    />
                  </group>
                ))}
                <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={9} blur={2.4} />
              </Suspense>
              <OrbitControls maxPolarAngle={Math.PI / 2 - 0.05} minDistance={1.5} maxDistance={10} />
            </Canvas>
          </div>
        </div>

        <aside className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-4 text-xs lg:col-span-4">
          <div>
            <p className="font-bold uppercase tracking-wide text-ink">Add 3D Products</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {GARDEN_PALETTE.map((entry) => (
                <button
                  key={entry.kind}
                  type="button"
                  onClick={() => addItem(entry)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong bg-canvas px-2 font-medium text-ink hover:border-ink"
                >
                  <Plus className="h-3 w-3 text-accent-accessible" aria-hidden="true" />
                  <span className="truncate">{entry.label}</span>
                </button>
              ))}
            </div>
          </div>

          {selected ? (
            <div className="space-y-2.5 rounded-sm border border-border bg-canvas p-3">
              <div className="flex items-center justify-between">
                <strong className="text-ink">{selected.label}</strong>
                <button
                  type="button"
                  onClick={removeSelected}
                  className="inline-flex items-center gap-1 text-red-700 hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              </div>
              <label className="block">
                <span className="text-ink-muted">Left / Right ({selected.x.toFixed(1)} m)</span>
                <input
                  type="range"
                  min={-3.5}
                  max={3.5}
                  step={0.15}
                  value={selected.x}
                  onChange={(e) => updateSelected({ x: Number(e.target.value) })}
                  className="w-full accent-accent-accessible"
                />
              </label>
              <label className="block">
                <span className="text-ink-muted">Back / Front ({selected.z.toFixed(1)} m)</span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.15}
                  value={selected.z}
                  onChange={(e) => updateSelected({ z: Number(e.target.value) })}
                  className="w-full accent-accent-accessible"
                />
              </label>
              <button
                type="button"
                onClick={() => updateSelected({ rotY: selected.rotY + Math.PI / 4 })}
                className="inline-flex min-h-8 items-center gap-1 rounded-sm border border-border-strong bg-surface px-2.5 font-semibold"
              >
                <RotateCw className="h-3 w-3" />
                Rotate 45°
              </button>
            </div>
          ) : (
            <p className="text-ink-muted">Tap any object in the 3D garden to move or rotate it.</p>
          )}

          <div className="mt-auto space-y-2">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-sm border border-border-strong bg-canvas px-3 font-semibold text-ink hover:border-ink"
            >
              <Download className="h-3.5 w-3.5" />
              Download 3D Snapshot PNG
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaced([]);
                setSelectedUid(null);
              }}
              className="min-h-9 w-full rounded-sm text-ink-muted hover:text-ink"
            >
              Clear Scene
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
