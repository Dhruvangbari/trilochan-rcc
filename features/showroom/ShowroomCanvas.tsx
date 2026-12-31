"use client";

import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ShowroomModelMesh } from "./ShowroomModels";
import {
  DimensionAnnotations,
  ProductHotspots,
  ScaleReferences,
} from "./ShowroomOverlays";
import {
  resolveGraphicsQuality,
  type GraphicsQualitySetting,
} from "./pbr-textures";
import {
  SHOWROOM_ENVIRONMENTS,
  type CameraPreset,
  type ShowroomEnvironment,
  type ShowroomHotspot,
  type ShowroomModelKind,
} from "./showroom-catalog";
import type { DimensionUnit } from "@/lib/utils/units";
import type { Locale, Product3DAsset } from "@/types/database";

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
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

export interface CameraSyncState {
  position: [number, number, number];
  target: [number, number, number];
  sourceId: string;
}

function getPresetPosition(
  preset: CameraPreset,
  dist: number,
  targetY: number
): [number, number, number] {
  switch (preset) {
    case "front":
      return [0, targetY + dist * 0.08, dist];
    case "rear":
      return [0, targetY + dist * 0.08, -dist];
    case "left":
      return [-dist, targetY + dist * 0.08, 0];
    case "right":
      return [dist, targetY + dist * 0.08, 0];
    case "top":
      return [0, dist * 1.15, 0.08];
    case "isometric":
    default:
      return [dist * 0.72, targetY + dist * 0.48, dist * 0.85];
  }
}

function CameraController({
  instanceId,
  resetTick,
  zoomStep,
  preset,
  nominalHeightM,
  nominalWidthM,
  materialCloseUp,
  enablePan,
  cameraPosOverride,
  syncState,
  onSyncChange,
  onGlReady,
}: {
  instanceId: string;
  resetTick: number;
  zoomStep: { n: number; delta: number };
  preset: CameraPreset;
  nominalHeightM: number;
  nominalWidthM: number;
  materialCloseUp: boolean;
  enablePan: boolean;
  cameraPosOverride?: { x: number; y: number; z: number } | null;
  syncState?: CameraSyncState | null;
  onSyncChange?: (state: CameraSyncState) => void;
  onGlReady?: (gl: THREE.WebGLRenderer) => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, gl } = useThree();
  const isApplyingSyncRef = useRef(false);

  useEffect(() => {
    if (onGlReady) onGlReady(gl);
  }, [gl, onGlReady]);

  // Apply preset / reset / material close-up framing
  useEffect(() => {
    const span = Math.max(nominalHeightM, nominalWidthM, 0.5);
    const dist = materialCloseUp ? span * 1.05 : Math.max(1.15, span * 2.15);
    const targetY = Math.max(0.12, nominalHeightM * 0.48);

    if (cameraPosOverride && preset === "isometric" && !materialCloseUp && resetTick === 0) {
      camera.position.set(cameraPosOverride.x, cameraPosOverride.y, cameraPosOverride.z);
    } else {
      const [px, py, pz] = getPresetPosition(preset, dist, targetY);
      camera.position.set(px, py, pz);
    }
    if (controlsRef.current) {
      controlsRef.current.target.set(0, targetY, 0);
      controlsRef.current.update();
    } else {
      camera.lookAt(0, targetY, 0);
    }
  }, [resetTick, preset, nominalHeightM, nominalWidthM, materialCloseUp, camera, cameraPosOverride]);

  // Apply discrete +/- button zoom
  useEffect(() => {
    if (zoomStep.n === 0 || !controlsRef.current) return;
    const target = controlsRef.current.target;
    const offset = camera.position.clone().sub(target);
    const nextLen = Math.min(12, Math.max(0.4, offset.length() * zoomStep.delta));
    offset.setLength(nextLen);
    camera.position.copy(target).add(offset);
    controlsRef.current.update();
  }, [zoomStep, camera]);

  // Apply external synchronized camera updates in Compare mode
  useEffect(() => {
    if (!syncState || syncState.sourceId === instanceId || !controlsRef.current) return;
    isApplyingSyncRef.current = true;
    camera.position.set(...syncState.position);
    controlsRef.current.target.set(...syncState.target);
    controlsRef.current.update();
    isApplyingSyncRef.current = false;
  }, [syncState, instanceId, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={enablePan}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.4}
      maxDistance={12}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onEnd={() => {
        if (!onSyncChange || isApplyingSyncRef.current || !controlsRef.current) return;
        const p = camera.position;
        const t = controlsRef.current.target;
        onSyncChange({
          sourceId: instanceId,
          position: [p.x, p.y, p.z],
          target: [t.x, t.y, t.z],
        });
      }}
    />
  );
}

export function ShowroomCanvas({
  instanceId = "main",
  kind,
  color,
  trimColor,
  environment = "white-studio",
  quality = "auto",
  autoRotate = false,
  wireframe = false,
  exploded = false,
  materialCloseUp = false,
  showMeasurements = false,
  showHotspots = false,
  hotspots = [],
  activeHotspotId = null,
  onSelectHotspot,
  showHuman = false,
  showDoor = false,
  showRuler = false,
  showGrid = false,
  unit = "cm",
  locale = "en",
  asset = null,
  nominalHeightM = 0.6,
  nominalWidthM = 0.6,
  nominalDepthM = 0.6,
  preset = "isometric",
  resetTick = 0,
  zoomStep = { n: 0, delta: 1 },
  wallBays = 2,
  wallHeight = 1.6,
  enablePan = true,
  syncState = null,
  onSyncChange,
  onCaptureReady,
  fallback,
}: {
  instanceId?: string;
  kind: ShowroomModelKind;
  color: string;
  trimColor?: string;
  environment?: ShowroomEnvironment;
  quality?: GraphicsQualitySetting;
  autoRotate?: boolean;
  wireframe?: boolean;
  exploded?: boolean;
  materialCloseUp?: boolean;
  showMeasurements?: boolean;
  showHotspots?: boolean;
  hotspots?: ShowroomHotspot[];
  activeHotspotId?: string | null;
  onSelectHotspot?: (hs: ShowroomHotspot) => void;
  showHuman?: boolean;
  showDoor?: boolean;
  showRuler?: boolean;
  showGrid?: boolean;
  unit?: DimensionUnit;
  locale?: Locale;
  asset?: Product3DAsset | null;
  nominalHeightM?: number;
  nominalWidthM?: number;
  nominalDepthM?: number;
  preset?: CameraPreset;
  resetTick?: number;
  zoomStep?: { n: number; delta: number };
  wallBays?: number;
  wallHeight?: number;
  enablePan?: boolean;
  syncState?: CameraSyncState | null;
  onSyncChange?: (state: CameraSyncState) => void;
  onCaptureReady?: (captureFn: () => string | null) => void;
  fallback: ReactNode;
}) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [inView, setInView] = useState(true);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebglOk(detectWebGLSupport());
  }, []);

  // Pause 3D rendering when viewer is scrolled out of the viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (webglOk === false || contextLost) return <>{fallback}</>;
  if (webglOk === null) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-muted text-sm text-ink-muted">
        Initializing 3D studio…
      </div>
    );
  }

  const effectiveQuality = resolveGraphicsQuality(quality);
  const env =
    SHOWROOM_ENVIRONMENTS.find((e) => e.id === environment) ??
    SHOWROOM_ENVIRONMENTS[0];

  const dpr: [number, number] =
    effectiveQuality === "low" ? [0.75, 1] : effectiveQuality === "high" ? [1, 1.75] : [1, 1.5];
  const shadowSize = effectiveQuality === "low" ? 512 : 1024;
  const scaleRefOffsetX = Math.max(0.75, nominalWidthM / 2 + 0.52);
  const activeRotate = inView && autoRotate && !showMeasurements && !showHotspots;
  const frameloop = !inView ? "never" : activeRotate ? "always" : "demand";

  return (
    <div ref={wrapperRef} className="h-full w-full">
    <CanvasErrorBoundary fallback={fallback}>
      <Canvas
        frameloop={frameloop}
        shadows={effectiveQuality !== "low"}
        dpr={dpr}
        camera={{ fov: 38, near: 0.05, far: 80 }}
        gl={{
          antialias: effectiveQuality !== "low",
          powerPreference: "default",
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: env.id === "dark-studio" ? 1.08 : 1.0,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          gl.domElement.addEventListener("webglcontextrestored", () => {
            setContextLost(false);
          });
          if (onCaptureReady) {
            onCaptureReady(() => {
              try {
                return gl.domElement.toDataURL("image/png");
              } catch {
                return null;
              }
            });
          }
        }}
        className="h-full w-full touch-none"
      >
        <color attach="background" args={[env.bg]} />

        {/* Studio three-point + hemisphere + procedural Lightformer reflections */}
        <hemisphereLight
          args={[env.hemiSky, env.hemiGround, env.hemiIntensity]}
        />
        <directionalLight
          position={[4.5, 6.5, 3.8]}
          intensity={env.keyIntensity}
          color={env.keyLightColor}
          castShadow={effectiveQuality !== "low"}
          shadow-mapSize-width={shadowSize}
          shadow-mapSize-height={shadowSize}
          shadow-camera-near={0.5}
          shadow-camera-far={22}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[-4, 3.5, -3.5]}
          intensity={env.rimIntensity}
          color={env.rimLightColor}
        />

        {effectiveQuality !== "low" ? (
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={1.5}
              position={[0, 6, 2]}
              scale={[8, 4, 1]}
              rotation={[Math.PI / 2, 0, 0]}
              color="#FFFFFF"
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              position={[-5, 2, 0]}
              scale={[4, 4, 1]}
              rotation={[0, Math.PI / 2, 0]}
              color="#DDE8F5"
            />
            <Lightformer
              form="rect"
              intensity={0.7}
              position={[5, 2, -2]}
              scale={[4, 3, 1]}
              rotation={[0, -Math.PI / 2, 0]}
              color="#FFF0DF"
            />
          </Environment>
        ) : null}

        {/* Ground plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.004, 0]}
          receiveShadow
        >
          <planeGeometry args={[32, 32]} />
          <meshStandardMaterial
            color={env.floorColor}
            roughness={env.floorRoughness}
            metalness={0}
          />
        </mesh>

        <Suspense fallback={null}>
          <ShowroomModelMesh
            kind={kind}
            color={color}
            trimColor={trimColor}
            autoRotate={activeRotate}
            wireframe={wireframe}
            exploded={exploded}
            quality={effectiveQuality}
            wallBays={wallBays}
            wallHeight={wallHeight}
            glbUrl={asset?.glb_url ?? null}
            modelScale={asset?.model_scale ?? 1}
            rotationYDeg={asset?.rotation_y_deg ?? 0}
          />

          <ScaleReferences
            showHuman={showHuman}
            showDoor={showDoor}
            showRuler={showRuler}
            showGrid={showGrid}
            offsetX={scaleRefOffsetX}
          />

          {showMeasurements ? (
            <DimensionAnnotations
              asset={asset}
              nominalHeightM={nominalHeightM}
              nominalWidthM={nominalWidthM}
              nominalDepthM={nominalDepthM}
              unit={unit}
              locale={locale}
            />
          ) : null}

          {showHotspots && onSelectHotspot ? (
            <ProductHotspots
              hotspots={hotspots}
              activeId={activeHotspotId}
              onSelect={onSelectHotspot}
            />
          ) : null}

          <ContactShadows
            frames={1}
            resolution={effectiveQuality === "low" ? 256 : 512}
            position={[0, 0.002, 0]}
            opacity={env.shadowOpacity}
            scale={6}
            blur={2.4}
            far={3.5}
          />
        </Suspense>

        <CameraController
          instanceId={instanceId}
          resetTick={resetTick}
          zoomStep={zoomStep}
          preset={preset}
          nominalHeightM={nominalHeightM}
          nominalWidthM={nominalWidthM}
          materialCloseUp={materialCloseUp}
          enablePan={enablePan}
          cameraPosOverride={asset?.camera_pos_json ?? null}
          syncState={syncState}
          onSyncChange={onSyncChange}
        />
      </Canvas>
    </CanvasErrorBoundary>
    </div>
  );
}
