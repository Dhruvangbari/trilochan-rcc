"use client";

import { Component, Suspense, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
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

function AuthorizedGltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

/** Creates a subtle procedural concrete noise CanvasTexture (zero external download). */
function useConcreteBumpTexture(): THREE.CanvasTexture | null {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    // Deterministic LCG PRNG so texture generation stays pure across renders
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < 6500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const shade = 100 + Math.floor(rand() * 55);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }, []);
}

function PotModel({
  color,
  bump,
}: {
  color: string;
  bump: THREE.CanvasTexture | null;
}) {
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.55, 0),
      new THREE.Vector2(0.62, 0.14),
      new THREE.Vector2(0.76, 0.5),
      new THREE.Vector2(0.92, 0.92),
      new THREE.Vector2(1.02, 1.12),
      new THREE.Vector2(1.04, 1.24),
      new THREE.Vector2(0.9, 1.24),
      new THREE.Vector2(0.84, 1.08),
      new THREE.Vector2(0.58, 0.18),
      new THREE.Vector2(0.01, 0.18),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          roughness={0.82}
          metalness={0.02}
          bumpMap={bump}
          bumpScale={0.025}
        />
      </mesh>
      {/* Decorative horizontal concrete ribs */}
      {[0.38, 0.62, 0.86].map((y, idx) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.71 + idx * 0.1, 0.03, 10, 36]} />
          <meshStandardMaterial color={color} roughness={0.85} bumpMap={bump} bumpScale={0.02} />
        </mesh>
      ))}
      {/* Soil disc */}
      <mesh position={[0, 1.05, 0]} receiveShadow>
        <cylinderGeometry args={[0.84, 0.82, 0.08, 28]} />
        <meshStandardMaterial color="#4B3B2E" roughness={1} />
      </mesh>
    </group>
  );
}

function PedestalUrnModel({
  color,
  trimColor,
  bump,
}: {
  color: string;
  trimColor: string;
  bump: THREE.CanvasTexture | null;
}) {
  const bowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0.88),
      new THREE.Vector2(0.28, 0.92),
      new THREE.Vector2(0.55, 1.15),
      new THREE.Vector2(0.74, 1.48),
      new THREE.Vector2(0.84, 1.62),
      new THREE.Vector2(0.72, 1.62),
      new THREE.Vector2(0.56, 1.38),
      new THREE.Vector2(0.01, 1.08),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  return (
    <group>
      {/* Base plinth */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.18, 0.92]} />
        <meshStandardMaterial color={color} roughness={0.84} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.4, 0.16, 20]} />
        <meshStandardMaterial color={trimColor} roughness={0.8} bumpMap={bump} bumpScale={0.02} />
      </mesh>
      {/* Column */}
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.25, 0.6, 20]} />
        <meshStandardMaterial color={color} roughness={0.82} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      {/* Bowl */}
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.8} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      {/* Accent rim band */}
      <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.78, 0.045, 12, 32]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
    </group>
  );
}

function RectangularPlanterModel({
  color,
  bump,
}: {
  color: string;
  bump: THREE.CanvasTexture | null;
}) {
  return (
    <group>
      {/* Outer trough walls */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.72, 0.84]} />
        <meshStandardMaterial color={color} roughness={0.84} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      {/* Top rim lip */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, 0.09, 0.94]} />
        <meshStandardMaterial color={color} roughness={0.8} bumpMap={bump} bumpScale={0.02} />
      </mesh>
      {/* Soil bed */}
      <mesh position={[0, 0.79, 0]} receiveShadow>
        <boxGeometry args={[1.94, 0.06, 0.68]} />
        <meshStandardMaterial color="#4B3B2E" roughness={1} />
      </mesh>
      {/* Base feet */}
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.1, 0.78]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function BenchModel({
  color,
  legColor,
  bump,
}: {
  color: string;
  legColor: string;
  bump: THREE.CanvasTexture | null;
}) {
  return (
    <group>
      {/* Concrete side leg supports */}
      {[-0.98, 0.98].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.36, 0.12]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.72, 0.62]} />
            <meshStandardMaterial color={legColor} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
          </mesh>
          <mesh position={[0, 0.94, -0.24]} rotation={[-0.22, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.68, 0.14]} />
            <meshStandardMaterial color={legColor} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
          </mesh>
        </group>
      ))}
      {/* Seat slats */}
      {[-0.08, 0.14, 0.36].map((z) => (
        <mesh key={z} position={[0, 0.72, z]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.08, 0.16]} />
          <meshStandardMaterial color={color} roughness={0.78} bumpMap={bump} bumpScale={0.02} />
        </mesh>
      ))}
      {/* Backrest slats */}
      {[0.92, 1.12].map((y, idx) => (
        <mesh
          key={y}
          position={[0, y, -0.21 - idx * 0.045]}
          rotation={[-0.22, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.35, 0.14, 0.07]} />
          <meshStandardMaterial color={color} roughness={0.78} bumpMap={bump} bumpScale={0.02} />
        </mesh>
      ))}
    </group>
  );
}

function CompoundWallModel({
  color,
  trimColor,
  bump,
  bays = 2,
  wallHeight = 1.6,
  decorative = true,
}: {
  color: string;
  trimColor: string;
  bump: THREE.CanvasTexture | null;
  bays?: number;
  wallHeight?: number;
  decorative?: boolean;
}) {
  const bayWidth = 1.45;
  const totalWidth = bays * bayWidth;
  const plankCount = Math.max(3, Math.round(wallHeight / 0.34));
  const plankH = (wallHeight - 0.16) / plankCount;

  return (
    <group position={[-totalWidth / 2, 0, 0]}>
      {/* Vertical H-pillars */}
      {Array.from({ length: bays + 1 }).map((_, idx) => (
        <group key={idx} position={[idx * bayWidth, 0, 0]}>
          <mesh position={[0, (wallHeight + 0.2) / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, wallHeight + 0.2, 0.16]} />
            <meshStandardMaterial color={trimColor} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
          </mesh>
          <mesh position={[0, wallHeight + 0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.07, 0.24]} />
            <meshStandardMaterial color={trimColor} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Stacked horizontal panels */}
      {Array.from({ length: bays }).map((_, bayIdx) => {
        const cx = bayIdx * bayWidth + bayWidth / 2;
        return (
          <group key={bayIdx}>
            {Array.from({ length: plankCount }).map((__, pIdx) => {
              const y = 0.12 + pIdx * plankH + plankH / 2;
              const isTop = pIdx === plankCount - 1;
              return (
                <mesh key={pIdx} position={[cx, y, 0]} castShadow receiveShadow>
                  <boxGeometry args={[bayWidth - 0.16, plankH - 0.03, 0.075]} />
                  <meshStandardMaterial
                    color={decorative && isTop ? trimColor : color}
                    roughness={0.85}
                    bumpMap={bump}
                    bumpScale={0.028}
                  />
                </mesh>
              );
            })}
            {/* Subtle decorative arch cap on top when decorative mode selected */}
            {decorative ? (
              <mesh position={[cx, wallHeight + 0.02, 0]} castShadow>
                <boxGeometry args={[bayWidth - 0.12, 0.09, 0.11]} />
                <meshStandardMaterial color={trimColor} roughness={0.82} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

function ChamberCoverModel({
  color,
  trimColor,
  bump,
}: {
  color: string;
  trimColor: string;
  bump: THREE.CanvasTexture | null;
}) {
  return (
    <group position={[0, 0.12, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.2, 1.6]} />
        <meshStandardMaterial color={color} roughness={0.88} bumpMap={bump} bumpScale={0.03} />
      </mesh>
      {/* Subtle bevel top border */}
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.03, 1.48]} />
        <meshStandardMaterial color={trimColor} roughness={0.9} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      {/* Diamond motif centerpiece */}
      <mesh position={[0, 0.135, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[0.52, 0.02, 0.52]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* Lifting-hook pockets */}
      {[-0.56, 0.56].map((x) => (
        <mesh key={x} position={[x, 0.132, 0]}>
          <boxGeometry args={[0.14, 0.025, 0.22]} />
          <meshStandardMaterial color="#3A3D42" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function JaliPanelModel({
  color,
  bump,
}: {
  color: string;
  bump: THREE.CanvasTexture | null;
}) {
  return (
    <group position={[0, 0.9, 0]}>
      {/* Outer square frame */}
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.16, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      <mesh position={[0, -0.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.16, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      <mesh position={[-0.68, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 1.5, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      <mesh position={[0.68, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 1.5, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.86} bumpMap={bump} bumpScale={0.025} />
      </mesh>
      {/* Geometric X-pattern ventilation bars */}
      <mesh rotation={[0, 0, Math.PI / 4]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.15, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.84} bumpMap={bump} bumpScale={0.02} />
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 4]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.15, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.84} bumpMap={bump} bumpScale={0.02} />
      </mesh>
      {/* Center diamond hub */}
      <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.38, 0.38, 0.2]} />
        <meshStandardMaterial color={color} roughness={0.84} />
      </mesh>
    </group>
  );
}

export function ShowroomModelMesh({
  kind,
  color,
  trimColor,
  autoRotate,
  wallBays = 2,
  wallHeight = 1.6,
  wallDecorative = true,
  glbUrl,
}: {
  kind: ShowroomModelKind;
  color: string;
  trimColor?: string;
  autoRotate: boolean;
  wallBays?: number;
  wallHeight?: number;
  wallDecorative?: boolean;
  glbUrl?: string | null;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const bump = useConcreteBumpTexture();
  const accent = trimColor ?? "#8E9295";

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  const proceduralFallback = (
    <>
      {kind === "pot" && <PotModel color={color} bump={bump} />}
      {kind === "pedestal" && (
        <PedestalUrnModel color={color} trimColor={accent} bump={bump} />
      )}
      {kind === "rectangular" && (
        <RectangularPlanterModel color={color} bump={bump} />
      )}
      {kind === "bench" && (
        <BenchModel color={color} legColor={accent} bump={bump} />
      )}
      {kind === "wall" && (
        <CompoundWallModel
          color={color}
          trimColor={accent}
          bump={bump}
          bays={wallBays}
          wallHeight={wallHeight}
          decorative={wallDecorative}
        />
      )}
      {kind === "chamber" && (
        <ChamberCoverModel color={color} trimColor={accent} bump={bump} />
      )}
      {kind === "jali" && <JaliPanelModel color={color} bump={bump} />}
    </>
  );

  return (
    <group ref={groupRef}>
      {glbUrl ? (
        <ModelLoadBoundary fallback={proceduralFallback}>
          <Suspense fallback={proceduralFallback}>
            <AuthorizedGltfModel url={glbUrl} />
          </Suspense>
        </ModelLoadBoundary>
      ) : (
        proceduralFallback
      )}
    </group>
  );
}
