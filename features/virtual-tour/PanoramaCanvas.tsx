"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Html, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { TourHotspot } from "@/types/database";

function detectWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

class PanoramaErrorBoundary extends Component<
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

function yawPitchToPosition(yawDeg: number, pitchDeg: number, radius = 420): [number, number, number] {
  const phi = THREE.MathUtils.degToRad(90 - pitchDeg);
  const theta = THREE.MathUtils.degToRad(yawDeg);
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function EquirectangularSphere({
  url,
  hotspots,
  onSelectHotspot,
}: {
  url: string;
  hotspots: TourHotspot[];
  onSelectHotspot: (hotspot: TourHotspot) => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    let disposed = false;
    loader.load(
      url,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!disposed) setTexture(null);
      }
    );
    return () => {
      disposed = true;
    };
  }, [url]);

  const geometry = useMemo(() => new THREE.SphereGeometry(500, 60, 40), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh geometry={geometry} scale={[-1, 1, 1]}>
        {texture ? (
          <meshBasicMaterial map={texture} side={THREE.BackSide} />
        ) : (
          <meshBasicMaterial color="#2C2F33" side={THREE.BackSide} />
        )}
      </mesh>
      {hotspots.map((hs) => {
        const pos = yawPitchToPosition(hs.yaw, hs.pitch, 400);
        return (
          <Html key={hs.id} position={pos} center distanceFactor={550}>
            <button
              type="button"
              onClick={() => onSelectHotspot(hs)}
              className="whitespace-nowrap rounded-full border-2 border-white bg-accent-accessible px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105"
            >
              {hs.label}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

function PanoramaCameraRig({
  resetTick,
  gyroEnabled,
}: {
  resetTick: number;
  gyroEnabled: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const cam = controlsRef.current?.object;
    if (cam) {
      cam.position.set(0, 0, 0.1);
      cam.lookAt(0, 0, -1);
    }
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetTick]);

  useEffect(() => {
    if (!gyroEnabled || typeof window === "undefined") return;
    const onOrient = (ev: DeviceOrientationEvent) => {
      if (ev.alpha === null || ev.beta === null) return;
      const yaw = THREE.MathUtils.degToRad(ev.alpha);
      const pitch = THREE.MathUtils.degToRad(Math.max(-60, Math.min(60, ev.beta - 90)));
      const x = Math.cos(pitch) * Math.sin(yaw);
      const y = Math.sin(pitch);
      const z = Math.cos(pitch) * Math.cos(yaw);
      camera.lookAt(x * 10, y * 10, z * 10);
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [gyroEnabled, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={-0.45}
    />
  );
}

export function PanoramaCanvas({
  panoramaUrl,
  hotspots,
  resetTick,
  fov,
  gyroEnabled,
  fallback,
  onSelectHotspot,
}: {
  panoramaUrl: string;
  hotspots: TourHotspot[];
  resetTick: number;
  fov: number;
  gyroEnabled: boolean;
  fallback: ReactNode;
  onSelectHotspot: (hotspot: TourHotspot) => void;
}) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebglOk(detectWebGL());
  }, []);

  if (webglOk === false) return <>{fallback}</>;
  if (webglOk === null) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-charcoal-900 text-sm text-white/80">
        Loading 360° viewer…
      </div>
    );
  }

  return (
    <PanoramaErrorBoundary fallback={fallback}>
      <Canvas className="h-full w-full touch-none">
        <PerspectiveCamera makeDefault position={[0, 0, 0.1]} fov={fov} />
        <Suspense fallback={null}>
          <EquirectangularSphere
            url={panoramaUrl}
            hotspots={hotspots}
            onSelectHotspot={onSelectHotspot}
          />
        </Suspense>
        <PanoramaCameraRig resetTick={resetTick} gyroEnabled={gyroEnabled} />
      </Canvas>
    </PanoramaErrorBoundary>
  );
}
