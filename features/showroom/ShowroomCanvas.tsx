"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ShowroomModelMesh } from "./ShowroomModels";
import {
  SHOWROOM_ENVIRONMENTS,
  type ShowroomEnvironment,
  type ShowroomModelKind,
} from "./showroom-catalog";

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

function CameraController({
  resetTick,
  zoomStep,
  kind,
}: {
  resetTick: number;
  zoomStep: { n: number; delta: number };
  kind: ShowroomModelKind;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const dist = kind === "wall" ? 5.6 : kind === "bench" ? 4.2 : 3.5;
    camera.position.set(dist * 0.72, dist * 0.56, dist * 0.85);
    camera.lookAt(0, kind === "wall" ? 0.9 : 0.7, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, kind === "wall" ? 0.9 : 0.7, 0);
      controlsRef.current.update();
    }
  }, [resetTick, kind, camera]);

  useEffect(() => {
    if (zoomStep.n === 0 || !controlsRef.current) return;
    const target = controlsRef.current.target;
    const offset = camera.position.clone().sub(target);
    const nextLen = Math.min(9, Math.max(1.8, offset.length() * zoomStep.delta));
    offset.setLength(nextLen);
    camera.position.copy(target).add(offset);
    controlsRef.current.update();
  }, [zoomStep, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.8}
      maxDistance={9}
      maxPolarAngle={Math.PI / 2 - 0.04}
    />
  );
}

export function ShowroomCanvas({
  kind,
  color,
  trimColor,
  environment = "studio",
  autoRotate = true,
  resetTick = 0,
  zoomStep = { n: 0, delta: 1 },
  wallBays = 2,
  wallHeight = 1.6,
  wallDecorative = true,
  glbUrl,
  fallback,
}: {
  kind: ShowroomModelKind;
  color: string;
  trimColor?: string;
  environment?: ShowroomEnvironment;
  autoRotate?: boolean;
  resetTick?: number;
  zoomStep?: { n: number; delta: number };
  wallBays?: number;
  wallHeight?: number;
  wallDecorative?: boolean;
  glbUrl?: string | null;
  fallback: ReactNode;
}) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebglOk(detectWebGLSupport());
  }, []);

  if (webglOk === false) return <>{fallback}</>;
  if (webglOk === null) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-muted text-sm text-ink-muted">
        Initializing 3D showroom…
      </div>
    );
  }

  const env =
    SHOWROOM_ENVIRONMENTS.find((e) => e.id === environment) ??
    SHOWROOM_ENVIRONMENTS[0];

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [2.6, 2.0, 3.0], fov: 40 }}
        gl={{ antialias: true, powerPreference: "default" }}
        className="h-full w-full touch-none"
      >
        <color attach="background" args={[env.bg]} />
        <ambientLight intensity={env.ambientIntensity} />
        <directionalLight
          position={[5, 7, 4]}
          intensity={env.keyIntensity}
          color={env.keyLightColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#E6EEF8" />

        {/* Floor plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial color={env.floorColor} roughness={0.95} />
        </mesh>

        <Suspense fallback={null}>
          <ShowroomModelMesh
            kind={kind}
            color={color}
            trimColor={trimColor}
            autoRotate={autoRotate}
            wallBays={wallBays}
            wallHeight={wallHeight}
            wallDecorative={wallDecorative}
            glbUrl={glbUrl}
          />
          <ContactShadows
            position={[0, 0.005, 0]}
            opacity={0.38}
            scale={8}
            blur={2.2}
            far={4}
          />
        </Suspense>

        <CameraController resetTick={resetTick} zoomStep={zoomStep} kind={kind} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
