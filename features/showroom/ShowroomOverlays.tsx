"use client";

import { Html, Line } from "@react-three/drei";
import { formatDimension, getDimensionLabel, type DimensionUnit } from "@/lib/utils/units";
import type { Locale, Product3DAsset } from "@/types/database";
import type { ShowroomHotspot } from "./showroom-catalog";

/** 3D dimension line with end ticks and HTML readable label (always visible on rotate/zoom). */
function DimensionLine({
  start,
  end,
  label,
  color = "#C64B2B",
}: {
  start: [number, number, number];
  end: [number, number, number];
  label: string;
  color?: string;
}) {
  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2,
  ];
  const isVertical = Math.abs(start[1] - end[1]) > Math.abs(start[0] - end[0]);
  const tick = 0.04;
  const tickStart: [number, number, number] = isVertical
    ? [start[0] - tick, start[1], start[2]]
    : [start[0], start[1] - tick, start[2]];
  const tickStartEnd: [number, number, number] = isVertical
    ? [start[0] + tick, start[1], start[2]]
    : [start[0], start[1] + tick, start[2]];
  const tickEndA: [number, number, number] = isVertical
    ? [end[0] - tick, end[1], end[2]]
    : [end[0], end[1] - tick, end[2]];
  const tickEndB: [number, number, number] = isVertical
    ? [end[0] + tick, end[1], end[2]]
    : [end[0], end[1] + tick, end[2]];

  return (
    <group>
      <Line points={[start, end]} color={color} lineWidth={2} />
      <Line points={[tickStart, tickStartEnd]} color={color} lineWidth={2} />
      <Line points={[tickEndA, tickEndB]} color={color} lineWidth={2} />
      <Html position={mid} center style={{ pointerEvents: "none" }}>
        <span className="whitespace-nowrap rounded-sm border border-accent-accessible/40 bg-charcoal-900/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-white shadow">
          {label}
        </span>
      </Html>
    </group>
  );
}

/** Shows ONLY verified administrator-managed dimensions. Never invents measurements. */
export function DimensionAnnotations({
  asset,
  nominalHeightM,
  nominalWidthM,
  nominalDepthM,
  unit,
  locale,
}: {
  asset: Product3DAsset | null;
  nominalHeightM: number;
  nominalWidthM: number;
  nominalDepthM: number;
  unit: DimensionUnit;
  locale: Locale;
}) {
  const h = formatDimension(asset?.height_cm, unit);
  const w = formatDimension(asset?.width_cm, unit);
  const d = formatDimension(asset?.depth_cm, unit);
  const dia = formatDimension(asset?.diameter_cm, unit);

  if (!h && !w && !d && !dia) {
    return (
      <Html position={[0, nominalHeightM + 0.14, 0]} center style={{ pointerEvents: "none" }}>
        <span className="whitespace-nowrap rounded-sm border border-white/20 bg-charcoal-900/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg">
          Contact owner for exact measurements.
        </span>
      </Html>
    );
  }

  const hw = nominalWidthM / 2 + 0.14;
  const hd = nominalDepthM / 2 + 0.14;

  return (
    <group>
      {h ? (
        <DimensionLine
          start={[hw, 0, 0]}
          end={[hw, nominalHeightM, 0]}
          label={`${getDimensionLabel("height_cm", locale)}: ${h}`}
        />
      ) : null}
      {w || dia ? (
        <DimensionLine
          start={[-nominalWidthM / 2, 0.03, hd]}
          end={[nominalWidthM / 2, 0.03, hd]}
          label={`${getDimensionLabel(dia ? "diameter_cm" : "width_cm", locale)}: ${dia || w}`}
          color="#1D4ED8"
        />
      ) : null}
      {d && !dia ? (
        <DimensionLine
          start={[-hw, 0.03, -nominalDepthM / 2]}
          end={[-hw, 0.03, nominalDepthM / 2]}
          label={`${getDimensionLabel("depth_cm", locale)}: ${d}`}
          color="#0F766E"
        />
      ) : null}
    </group>
  );
}

/** Toggleable real-world scale reference objects (human 170cm, door 210x90cm, 1m ruler, grid). */
export function ScaleReferences({
  showHuman,
  showDoor,
  showRuler,
  showGrid,
  offsetX = 1.0,
}: {
  showHuman: boolean;
  showDoor: boolean;
  showRuler: boolean;
  showGrid: boolean;
  offsetX?: number;
}) {
  return (
    <group>
      {showGrid ? (
        <gridHelper args={[10, 20, "#C64B2B", "#9A9D9E"]} position={[0, 0.002, 0]} />
      ) : null}

      {showHuman ? (
        <group position={[offsetX, 0, -0.35]}>
          {/* Simplified 1.70 m reference silhouette */}
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 1.48, 12]} />
            <meshStandardMaterial color="#585D63" transparent opacity={0.42} roughness={1} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <sphereGeometry args={[0.1, 14, 12]} />
            <meshStandardMaterial color="#585D63" transparent opacity={0.48} roughness={1} />
          </mesh>
          <Html position={[0, 1.78, 0]} center style={{ pointerEvents: "none" }}>
            <span className="whitespace-nowrap rounded-sm bg-charcoal-900/85 px-1.5 py-0.5 text-[10px] text-white">
              Ref: 170 cm Person
            </span>
          </Html>
        </group>
      ) : null}

      {showDoor ? (
        <group position={[offsetX + 0.9, 0, -0.8]}>
          {/* Standard 210 × 90 cm door frame reference */}
          <mesh position={[0, 1.05, 0]}>
            <boxGeometry args={[0.9, 2.1, 0.04]} />
            <meshStandardMaterial color="#7C858E" transparent opacity={0.35} roughness={0.9} />
          </mesh>
          <Html position={[0, 2.18, 0]} center style={{ pointerEvents: "none" }}>
            <span className="whitespace-nowrap rounded-sm bg-charcoal-900/85 px-1.5 py-0.5 text-[10px] text-white">
              Ref: 210×90 cm Door
            </span>
          </Html>
        </group>
      ) : null}

      {showRuler ? (
        <group position={[0, 0.015, 0.72]}>
          <mesh>
            <boxGeometry args={[1.0, 0.015, 0.06]} />
            <meshStandardMaterial color="#E5A93B" roughness={0.6} />
          </mesh>
          <Html position={[0, 0.08, 0]} center style={{ pointerEvents: "none" }}>
            <span className="whitespace-nowrap rounded-sm bg-charcoal-900/85 px-1.5 py-0.5 text-[10px] text-white">
              1 m (100 cm) Scale Bar
            </span>
          </Html>
        </group>
      ) : null}
    </group>
  );
}

/** Interactive 3D component hotspot pins. */
export function ProductHotspots({
  hotspots,
  activeId,
  onSelect,
}: {
  hotspots: ShowroomHotspot[];
  activeId: string | null;
  onSelect: (hotspot: ShowroomHotspot) => void;
}) {
  return (
    <group>
      {hotspots.map((hs, idx) => {
        const active = hs.id === activeId;
        return (
          <Html key={hs.id} position={hs.position} center>
            <button
              type="button"
              onClick={() => onSelect(hs)}
              aria-label={hs.title}
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow-md transition-transform hover:scale-110 ${
                active
                  ? "border-white bg-accent-accessible text-white"
                  : "border-charcoal-900 bg-white text-charcoal-900"
              }`}
            >
              {idx + 1}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
