"use client";

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  createConcretePbrMaps,
  type ConcretePbrMaps,
  type GraphicsQuality,
} from "./pbr-textures";
import type { ShowroomModelKind } from "./showroom-catalog";

class ModelLoadBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function AuthorizedGltfModel({
  url,
  scale = 1,
  rotationYDeg = 0,
  wireframe = false,
}: {
  url: string;
  scale?: number;
  rotationYDeg?: number;
  wireframe?: boolean;
}) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if ("wireframe" in m) (m as THREE.MeshStandardMaterial).wireframe = wireframe;
          }
        }
      }
    });
    return copy;
  }, [scene, wireframe]);

  return (
    <primitive
      object={cloned}
      scale={scale}
      rotation={[0, THREE.MathUtils.degToRad(rotationYDeg), 0]}
    />
  );
}

/** Shared hook creating & disposing deterministic PBR concrete maps by quality tier. */
function useConcretePbr(quality: GraphicsQuality) {
  const maps = useMemo(() => createConcretePbrMaps(quality, 2026), [quality]);
  useEffect(() => {
    return () => {
      maps?.dispose();
    };
  }, [maps]);
  return maps;
}

/** Creates a reusable matte concrete PBR material prop spread (never glossy plastic). */
function matProps(
  color: string,
  maps: ConcretePbrMaps | null,
  wireframe: boolean,
  roughness = 0.88,
  normalScale = 0.65
) {
  return {
    color,
    map: maps?.colorMap ?? null,
    normalMap: maps?.normalMap ?? null,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    roughnessMap: maps?.roughnessMap ?? null,
    roughness,
    metalness: 0.02,
    aoMap: maps?.aoMap ?? null,
    aoMapIntensity: 0.5,
    wireframe,
  };
}

/** Disposes a BufferGeometry cleanly when unmounted or recreated. */
function useAutoDispose(geo: THREE.BufferGeometry) {
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
}

/** Hollow lathe planter geometry builder with optional spiral or vertical flute vertex displacement. */
function buildHollowLathe(
  outerProfile: Array<[number, number]>,
  wallThickness: number,
  radialSegments: number,
  relief?: { mode: "spiral" | "flute" | "none"; amplitude: number; count: number }
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  // Outer curve from drainage rim bottom up to top rim lip
  for (const [r, y] of outerProfile) {
    pts.push(new THREE.Vector2(Math.max(0.03, r), y));
  }
  // Inner lip down to hollow cavity bottom (realistic wall thickness)
  const [topR, topY] = outerProfile[outerProfile.length - 1];
  const innerTopR = Math.max(0.06, topR - wallThickness);
  pts.push(new THREE.Vector2(innerTopR, topY));
  for (let i = outerProfile.length - 2; i >= 1; i--) {
    const [r, y] = outerProfile[i];
    pts.push(new THREE.Vector2(Math.max(0.05, r - wallThickness), Math.max(0.045, y)));
  }
  // Bottom drainage hole ring inside base
  pts.push(new THREE.Vector2(0.04, 0.045));
  pts.push(new THREE.Vector2(0.04, 0));
  pts.push(new THREE.Vector2(outerProfile[0][0], 0));

  const geo = new THREE.LatheGeometry(pts, radialSegments);

  if (relief && relief.mode !== "none") {
    const pos = geo.attributes.position;
    const maxY = topY;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      // Apply relief only on outer exterior band away from very bottom/lip
      if (y > 0.06 && y < maxY - 0.045 && r > 0.14) {
        const theta = Math.atan2(z, x);
        const isOuter = r > 0.19;
        if (isOuter) {
          let wave = 0;
          if (relief.mode === "spiral") {
            wave = Math.sin(y * relief.count * 6.0 + theta * 2.0);
          } else {
            wave = Math.sin(theta * relief.count);
          }
          const delta = Math.max(-0.5, wave) * relief.amplitude;
          const factor = (r + delta) / r;
          pos.setX(i, x * factor);
          pos.setZ(i, z * factor);
        }
      }
    }
    pos.needsUpdate = true;
  }

  geo.computeVertexNormals();
  return geo;
}

/** Extruded hollow box planter helper (true hollow interior walls + base pad). */
function buildHollowBoxWall(
  outerW: number,
  outerD: number,
  wallT: number,
  height: number
): THREE.ExtrudeGeometry {
  const r = 0.025;
  const hw = outerW / 2;
  const hd = outerD / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const hole = new THREE.Path();
  const iw = hw - wallT;
  const id = hd - wallT;
  hole.moveTo(-iw, -id);
  hole.lineTo(iw, -id);
  hole.lineTo(iw, id);
  hole.lineTo(-iw, id);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/* ============================================================================
   1. Spiral Cement Pot
   ========================================================================== */
function SpiralPotModel({ color, maps, wireframe, segs }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean; segs: number }) {
  const geo = useAutoDispose(
    useMemo(
      () =>
        buildHollowLathe(
          [
            [0.145, 0],
            [0.155, 0.04],
            [0.185, 0.14],
            [0.225, 0.3],
            [0.252, 0.44],
            [0.272, 0.51],
            [0.275, 0.555],
            [0.258, 0.56],
          ],
          0.026,
          segs,
          { mode: "spiral", amplitude: 0.008, count: 8 }
        ),
      [segs]
    )
  );

  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.86)} />
      </mesh>
      <mesh position={[0, 0.538, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.256, 0.016, 12, segs]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.84)} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   2. Round Ribbed Cement Pot
   ========================================================================== */
function RoundPotModel({ color, maps, wireframe, segs }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean; segs: number }) {
  const geo = useAutoDispose(
    useMemo(
      () =>
        buildHollowLathe(
          [
            [0.155, 0],
            [0.165, 0.05],
            [0.205, 0.16],
            [0.242, 0.31],
            [0.268, 0.44],
            [0.28, 0.49],
            [0.282, 0.52],
            [0.262, 0.52],
          ],
          0.028,
          segs
        ),
      [segs]
    )
  );

  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.87)} />
      </mesh>
      {[0.17, 0.28, 0.39].map((y, idx) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.208 + idx * 0.026, 0.012, 10, segs]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.84)} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================================
   3. Decorative Pedestal Urn Planter (supports Exploded View)
   ========================================================================== */
function PedestalUrnModel({
  color,
  trimColor,
  maps,
  wireframe,
  exploded,
  segs,
}: {
  color: string;
  trimColor: string;
  maps: ConcretePbrMaps | null;
  wireframe: boolean;
  exploded: boolean;
  segs: number;
}) {
  const bowlGeo = useAutoDispose(
    useMemo(
      () =>
        buildHollowLathe(
          [
            [0.085, 0],
            [0.13, 0.06],
            [0.21, 0.18],
            [0.258, 0.31],
            [0.278, 0.36],
            [0.272, 0.39],
          ],
          0.028,
          segs,
          { mode: "flute", amplitude: 0.009, count: 16 }
        ),
      [segs]
    )
  );

  const e = exploded ? 1 : 0;

  return (
    <group>
      {/* Square stepped plinth */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.08, 0.38]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.9)} />
        </mesh>
        <mesh position={[0, 0.095, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.31, 0.035, 0.31]} />
          <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.82)} />
        </mesh>
      </group>

      {/* Column pedestal (separates upward in Exploded mode) */}
      <group position={[0, 0.115 + e * 0.22, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.105, 0.14, 0.08, segs]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.86)} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.082, 0.095, 0.28, segs]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.85)} />
        </mesh>
        <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.09, 0.06, segs]} />
          <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.8)} />
        </mesh>
      </group>

      {/* Fluted hollow urn bowl */}
      <group position={[0, 0.52 + e * 0.48, 0]}>
        <mesh geometry={bowlGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.85)} />
        </mesh>
        <mesh position={[0, 0.375, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.268, 0.02, 12, segs]} />
          <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.78)} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   4. Fluted Chalice Planter
   ========================================================================== */
function FlutedPlanterModel({
  color,
  trimColor,
  maps,
  wireframe,
  exploded,
  segs,
}: {
  color: string;
  trimColor: string;
  maps: ConcretePbrMaps | null;
  wireframe: boolean;
  exploded: boolean;
  segs: number;
}) {
  const cupGeo = useAutoDispose(
    useMemo(
      () =>
        buildHollowLathe(
          [
            [0.08, 0],
            [0.115, 0.08],
            [0.165, 0.22],
            [0.215, 0.4],
            [0.242, 0.52],
            [0.238, 0.55],
          ],
          0.024,
          segs,
          { mode: "flute", amplitude: 0.011, count: 14 }
        ),
      [segs]
    )
  );

  const e = exploded ? 1 : 0;

  return (
    <group>
      <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.135, 0.165, 0.11, segs]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.88)} />
      </mesh>
      <mesh position={[0, 0.145 + e * 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.095, 0.125, 0.09, segs]} />
        <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.8)} />
      </mesh>
      <group position={[0, 0.2 + e * 0.34, 0]}>
        <mesh geometry={cupGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.84)} />
        </mesh>
        <mesh position={[0, 0.535, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.232, 0.016, 10, segs]} />
          <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.78)} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   5. Wide Bowl Planter
   ========================================================================== */
function BowlPlanterModel({ color, maps, wireframe, segs }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean; segs: number }) {
  const geo = useAutoDispose(
    useMemo(
      () =>
        buildHollowLathe(
          [
            [0.14, 0],
            [0.2, 0.04],
            [0.285, 0.12],
            [0.32, 0.21],
            [0.325, 0.27],
            [0.302, 0.28],
          ],
          0.026,
          segs
        ),
      [segs]
    )
  );

  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.86)} />
      </mesh>
      <mesh position={[0, 0.268, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.312, 0.014, 10, segs]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.82)} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   6. Square Cement Pot (true hollow interior walls)
   ========================================================================== */
function SquarePotModel({ color, maps, wireframe }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean }) {
  const wallGeo = useAutoDispose(useMemo(() => buildHollowBoxWall(0.46, 0.46, 0.042, 0.39), []));
  const rimGeo = useAutoDispose(useMemo(() => buildHollowBoxWall(0.5, 0.5, 0.056, 0.045), []));

  return (
    <group>
      {/* Stepped base pad */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.06, 0.38]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.9)} />
      </mesh>
      {/* Floor slab inside cavity */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[0.42, 0.04, 0.42]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.92)} />
      </mesh>
      <group position={[0, 0.06, 0]}>
        <mesh geometry={wallGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.87)} />
        </mesh>
      </group>
      <group position={[0, 0.445, 0]}>
        <mesh geometry={rimGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.84)} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   7. Rectangular Trough Planter (true hollow cavity + corner feet)
   ========================================================================== */
function RectangularPlanterModel({ color, maps, wireframe }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean }) {
  const bodyGeo = useAutoDispose(useMemo(() => buildHollowBoxWall(1.02, 0.39, 0.038, 0.33), []));
  const rimGeo = useAutoDispose(useMemo(() => buildHollowBoxWall(1.08, 0.44, 0.06, 0.042), []));

  return (
    <group>
      {[-0.39, 0.39].map((x) => (
        <mesh key={x} position={[x, 0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.056, 0.35]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.92)} />
        </mesh>
      ))}
      <mesh position={[0, 0.078, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.044, 0.35]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.92)} />
      </mesh>
      <group position={[0, 0.06, 0]}>
        <mesh geometry={bodyGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.87)} />
        </mesh>
      </group>
      <group position={[0, 0.39, 0]}>
        <mesh geometry={rimGeo} castShadow receiveShadow>
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.83)} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   8 & 9. RCC Garden Bench (+ optional Armrests, supports Exploded View)
   ========================================================================== */
function BenchModel({
  color,
  legColor,
  maps,
  wireframe,
  withArmrests,
  exploded,
}: {
  color: string;
  legColor: string;
  maps: ConcretePbrMaps | null;
  wireframe: boolean;
  withArmrests: boolean;
  exploded: boolean;
}) {
  const e = exploded ? 1 : 0;

  return (
    <group>
      {/* Heavy concrete leg supports */}
      {[-0.68, 0.68].map((x) => (
        <group key={x} position={[x + Math.sign(x) * e * 0.24, 0, 0]}>
          {/* Main leg body */}
          <mesh position={[0, 0.22, 0.06]} castShadow receiveShadow>
            <boxGeometry args={[0.11, 0.44, 0.44]} />
            <meshStandardMaterial {...matProps(legColor, maps, wireframe, 0.9)} />
          </mesh>
          {/* Rear angled backrest upright */}
          <mesh position={[0, 0.6, -0.18]} rotation={[-0.22, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.11, 0.5, 0.095]} />
            <meshStandardMaterial {...matProps(legColor, maps, wireframe, 0.9)} />
          </mesh>
          {/* Wide base stabilizer foot */}
          <mesh position={[0, 0.028, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.056, 0.5]} />
            <meshStandardMaterial {...matProps(legColor, maps, wireframe, 0.92)} />
          </mesh>
          {/* Optional sculpted concrete armrest */}
          {withArmrests ? (
            <group>
              <mesh position={[0, 0.61, 0.08]} castShadow receiveShadow>
                <boxGeometry args={[0.11, 0.06, 0.42]} />
                <meshStandardMaterial {...matProps(legColor, maps, wireframe, 0.87)} />
              </mesh>
              <mesh position={[0, 0.52, 0.26]} castShadow receiveShadow>
                <boxGeometry args={[0.11, 0.16, 0.06]} />
                <meshStandardMaterial {...matProps(legColor, maps, wireframe, 0.88)} />
              </mesh>
            </group>
          ) : null}
        </group>
      ))}

      {/* 3 Chamfered seat slats */}
      {[-0.08, 0.06, 0.2].map((z) => (
        <mesh key={z} position={[0, 0.46 + e * 0.2, z]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.05, 0.115]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.8)} />
        </mesh>
      ))}

      {/* 2 Angled backrest slats */}
      {[0.61, 0.77].map((y, idx) => (
        <mesh
          key={y}
          position={[0, y + e * 0.24, -0.15 - idx * 0.036 - e * 0.22]}
          rotation={[-0.22, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.56, 0.105, 0.048]} />
          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.8)} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================================
   10 & 11. Plain / Decorative RCC Compound Walls (supports Exploded View)
   ========================================================================== */
function CompoundWallModel({
  color,
  trimColor,
  maps,
  wireframe,
  bays,
  wallHeight,
  decorative,
  exploded,
}: {
  color: string;
  trimColor: string;
  maps: ConcretePbrMaps | null;
  wireframe: boolean;
  bays: number;
  wallHeight: number;
  decorative: boolean;
  exploded: boolean;
}) {
  const bayW = 1.48;
  const totalW = bays * bayW;
  const plankCount = Math.max(3, Math.round(wallHeight / 0.34));
  const plankH = (wallHeight - 0.1) / plankCount;
  const e = exploded ? 1 : 0;

  return (
    <group position={[-totalW / 2, 0, 0]}>
      {/* Vertical slotted H-pillars */}
      {Array.from({ length: bays + 1 }).map((_, idx) => (
        <group
          key={idx}
          position={[idx * bayW, 0, -e * 0.15]}
        >
          <mesh position={[0, (wallHeight + 0.14) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, wallHeight + 0.14, 0.15]} />
            <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.9)} />
          </mesh>
          {/* Groove accent channel hinting slotted construction */}
          <mesh position={[0, (wallHeight + 0.1) / 2, 0.078]}>
            <boxGeometry args={[0.04, wallHeight + 0.06, 0.01]} />
            <meshStandardMaterial color="#585C60" roughness={0.95} wireframe={wireframe} />
          </mesh>
          {/* Beveled cap */}
          <mesh position={[0, wallHeight + 0.17, 0]} castShadow>
            <boxGeometry args={[0.2, 0.055, 0.21]} />
            <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.86)} />
          </mesh>
        </group>
      ))}

      {/* Stacked horizontal planks */}
      {Array.from({ length: bays }).map((_, bayIdx) => {
        const cx = bayIdx * bayW + bayW / 2;
        return (
          <group key={bayIdx} position={[0, 0, e * 0.28]}>
            {Array.from({ length: plankCount }).map((__, pIdx) => {
              const y = 0.08 + pIdx * plankH + plankH / 2 + e * pIdx * 0.06;
              const isTop = pIdx === plankCount - 1;
              return (
                <group key={pIdx} position={[cx, y, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[bayW - 0.12, plankH - 0.022, 0.065]} />
                    <meshStandardMaterial
                      {...matProps(decorative && isTop ? trimColor : color, maps, wireframe, 0.88)}
                    />
                  </mesh>
                  {/* Decorative woven relief hint for decorative wall */}
                  {decorative && !isTop
                    ? [-0.42, 0, 0.42].map((rx) => (
                        <mesh key={rx} position={[rx, 0, 0.036]}>
                          <boxGeometry args={[0.32, plankH * 0.56, 0.012]} />
                          <meshStandardMaterial {...matProps(color, maps, wireframe, 0.86)} />
                        </mesh>
                      ))
                    : null}
                </group>
              );
            })}
            {decorative ? (
              <mesh position={[cx, wallHeight + 0.035 + e * 0.36, 0]} castShadow>
                <boxGeometry args={[bayW - 0.1, 0.075, 0.1]} />
                <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.85)} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

/* ============================================================================
   12. RCC Chamber Cover (chamfered top, diamond border, recessed lift pockets)
   ========================================================================== */
function ChamberCoverModel({ color, trimColor, maps, wireframe }: { color: string; trimColor: string; maps: ConcretePbrMaps | null; wireframe: boolean }) {
  return (
    <group position={[0, 0.06, 0]}>
      {/* Main slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.11, 0.9]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.92, 0.85)} />
      </mesh>
      {/* Top chamfered frame */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.018, 0.82]} />
        <meshStandardMaterial {...matProps(trimColor, maps, wireframe, 0.93)} />
      </mesh>
      {/* Diamond motif centerpiece */}
      <mesh position={[0, 0.074, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[0.3, 0.014, 0.3]} />
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.89)} />
      </mesh>
      {/* Twin realistic recessed lifting pockets + lift bar hint */}
      {[-0.31, 0.31].map((x) => (
        <group key={x} position={[x, 0.068, 0]}>
          <mesh>
            <boxGeometry args={[0.075, 0.022, 0.13]} />
            <meshStandardMaterial color="#2E3136" roughness={0.96} wireframe={wireframe} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.095, 8]} />
            <meshStandardMaterial color="#585D63" metalness={0.55} roughness={0.55} wireframe={wireframe} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ============================================================================
   13. Cement Jali Panel (True extruded frame with X-lattice cutout holes)
   ========================================================================== */
function JaliPanelModel({ color, maps, wireframe }: { color: string; maps: ConcretePbrMaps | null; wireframe: boolean }) {
  const geo = useAutoDispose(
    useMemo(() => {
      const s = 0.33; // 0.66m square panel
      const shape = new THREE.Shape();
      shape.moveTo(-s, -s);
      shape.lineTo(s, -s);
      shape.lineTo(s, s);
      shape.lineTo(-s, s);
      shape.closePath();

      // 4 crisp triangular airflow cutouts forming a true geometric X-pattern
      const inner = 0.255;
      const gap = 0.05;
      const holes = [
        [
          [-inner + gap, inner],
          [inner - gap, inner],
          [0, gap],
        ],
        [
          [inner, inner - gap],
          [inner, -inner + gap],
          [gap, 0],
        ],
        [
          [inner - gap, -inner],
          [-inner + gap, -inner],
          [0, -gap],
        ],
        [
          [-inner, -inner + gap],
          [-inner, inner - gap],
          [-gap, 0],
        ],
      ];

      for (const tri of holes) {
        const p = new THREE.Path();
        p.moveTo(tri[0][0], tri[0][1]);
        p.lineTo(tri[1][0], tri[1][1]);
        p.lineTo(tri[2][0], tri[2][1]);
        p.closePath();
        shape.holes.push(p);
      }

      const g = new THREE.ExtrudeGeometry(shape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.007,
        bevelSegments: 2,
      });
      g.center();
      g.computeVertexNormals();
      return g;
    }, [])
  );

  return (
    <group position={[0, 0.338, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial {...matProps(color, maps, wireframe, 0.88)} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   Main Exported Mesh Wrapper (GLB override + fallback + auto-rotate)
   ========================================================================== */
export function ShowroomModelMesh({
  kind,
  color,
  trimColor,
  autoRotate,
  wireframe = false,
  exploded = false,
  quality = "medium",
  wallBays = 2,
  wallHeight = 1.6,
  glbUrl,
  modelScale = 1,
  rotationYDeg = 0,
}: {
  kind: ShowroomModelKind;
  color: string;
  trimColor?: string;
  autoRotate: boolean;
  wireframe?: boolean;
  exploded?: boolean;
  quality?: GraphicsQuality;
  wallBays?: number;
  wallHeight?: number;
  glbUrl?: string | null;
  modelScale?: number;
  rotationYDeg?: number;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const maps = useConcretePbr(quality);
  const accent = trimColor ?? "#8E9295";
  const segs = quality === "high" ? 48 : quality === "medium" ? 36 : 24;

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.3;
    }
  });

  const proceduralFallback = (
    <>
      {kind === "spiral-pot" && <SpiralPotModel color={color} maps={maps} wireframe={wireframe} segs={segs} />}
      {kind === "round-pot" && <RoundPotModel color={color} maps={maps} wireframe={wireframe} segs={segs} />}
      {kind === "pedestal" && (
        <PedestalUrnModel color={color} trimColor={accent} maps={maps} wireframe={wireframe} exploded={exploded} segs={segs} />
      )}
      {kind === "fluted-planter" && (
        <FlutedPlanterModel color={color} trimColor={accent} maps={maps} wireframe={wireframe} exploded={exploded} segs={segs} />
      )}
      {kind === "bowl" && <BowlPlanterModel color={color} maps={maps} wireframe={wireframe} segs={segs} />}
      {kind === "square-pot" && <SquarePotModel color={color} maps={maps} wireframe={wireframe} />}
      {kind === "rectangular" && <RectangularPlanterModel color={color} maps={maps} wireframe={wireframe} />}
      {kind === "bench" && (
        <BenchModel color={color} legColor={accent} maps={maps} wireframe={wireframe} withArmrests={false} exploded={exploded} />
      )}
      {kind === "bench-armrest" && (
        <BenchModel color={color} legColor={accent} maps={maps} wireframe={wireframe} withArmrests exploded={exploded} />
      )}
      {kind === "wall-plain" && (
        <CompoundWallModel color={color} trimColor={accent} maps={maps} wireframe={wireframe} bays={wallBays} wallHeight={wallHeight} decorative={false} exploded={exploded} />
      )}
      {kind === "wall-decorative" && (
        <CompoundWallModel color={color} trimColor={accent} maps={maps} wireframe={wireframe} bays={wallBays} wallHeight={wallHeight} decorative exploded={exploded} />
      )}
      {kind === "chamber" && <ChamberCoverModel color={color} trimColor={accent} maps={maps} wireframe={wireframe} />}
      {kind === "jali" && <JaliPanelModel color={color} maps={maps} wireframe={wireframe} />}
    </>
  );

  return (
    <group ref={groupRef} scale={glbUrl ? 1 : modelScale}>
      {glbUrl ? (
        <ModelLoadBoundary fallback={proceduralFallback}>
          <Suspense fallback={proceduralFallback}>
            <AuthorizedGltfModel
              url={glbUrl}
              scale={modelScale}
              rotationYDeg={rotationYDeg}
              wireframe={wireframe}
            />
          </Suspense>
        </ModelLoadBoundary>
      ) : (
        proceduralFallback
      )}
    </group>
  );
}
