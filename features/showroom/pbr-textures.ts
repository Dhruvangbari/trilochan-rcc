import * as THREE from "three";

export type GraphicsQuality = "low" | "medium" | "high";
export type GraphicsQualitySetting = "auto" | GraphicsQuality;

/**
 * Picks an optimal graphics tier for the user's device to protect mobile FPS/TBT.
 */
export function resolveGraphicsQuality(setting: GraphicsQualitySetting): GraphicsQuality {
  if (setting !== "auto") return setting;
  if (typeof window === "undefined") return "low";
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  const smallScreen = window.innerWidth < 768;
  if (smallScreen || cores <= 4 || mem <= 4) return "low";
  if (cores >= 8 && mem >= 8 && window.innerWidth >= 1280) return "high";
  return "medium";
}

export interface ConcretePbrMaps {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makePrng(seedInit: number) {
  let seed = seedInit >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const QUALITY_SIZE: Record<GraphicsQuality, number> = {
  low: 128,
  medium: 256,
  high: 512,
};

// Module-level cache prevents regenerating 4 ImageData loops when switching products
const cachedMaps = new Map<string, ConcretePbrMaps>();

/**
 * Returns a cached deterministic set of seamless concrete PBR texture maps
 * (albedo variation, Sobel normal map, matte roughness map, subtle cavity AO)
 * with zero external network downloads.
 */
export function createConcretePbrMaps(
  quality: GraphicsQuality = "medium",
  seed = 2026
): ConcretePbrMaps | null {
  if (typeof document === "undefined") return null;

  const cacheKey = `${quality}:${seed}`;
  const existing = cachedMaps.get(cacheKey);
  if (existing) return existing;

  const size = QUALITY_SIZE[quality];
  const rand = makePrng(seed);

  const height = new Float32Array(size * size);
  for (let i = 0; i < height.length; i++) {
    height[i] = 0.56 + (rand() - 0.5) * 0.14;
  }

  const streakCount = quality === "high" ? 90 : quality === "medium" ? 45 : 22;
  for (let s = 0; s < streakCount; s++) {
    const sy = Math.floor(rand() * size);
    const amp = (rand() - 0.5) * 0.12;
    const thick = 1 + Math.floor(rand() * 3);
    for (let dy = 0; dy < thick; dy++) {
      const y = (sy + dy) % size;
      for (let x = 0; x < size; x++) {
        height[y * size + x] = Math.min(1, Math.max(0, height[y * size + x] + amp));
      }
    }
  }

  const poreCount = Math.floor(size * (quality === "high" ? 6.5 : quality === "medium" ? 4.2 : 2.5));
  for (let p = 0; p < poreCount; p++) {
    const cx = Math.floor(rand() * size);
    const cy = Math.floor(rand() * size);
    const r = 1 + Math.floor(rand() * (quality === "high" ? 2.4 : 1.7));
    const depth = 0.22 + rand() * 0.28;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = (cx + dx + size) % size;
        const y = (cy + dy + size) % size;
        const falloff = 1 - d / (r + 0.2);
        height[y * size + x] = Math.max(0.05, height[y * size + x] - depth * falloff);
      }
    }
  }

  const mkCanvas = () => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d")!;
    return { c, ctx, img: ctx.createImageData(size, size) };
  };

  const colorBuf = mkCanvas();
  const normBuf = mkCanvas();
  const roughBuf = mkCanvas();
  const aoBuf = mkCanvas();

  const at = (x: number, y: number) =>
    height[((y + size) % size) * size + ((x + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const h = height[y * size + x];

      const shade = Math.round(212 + (h - 0.5) * 76);
      colorBuf.img.data[idx] = shade;
      colorBuf.img.data[idx + 1] = shade;
      colorBuf.img.data[idx + 2] = Math.max(0, shade - 3);
      colorBuf.img.data[idx + 3] = 255;

      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);

      const strength = 2.6;
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      normBuf.img.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normBuf.img.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      normBuf.img.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      normBuf.img.data[idx + 3] = 255;

      const rough = Math.round(Math.min(248, Math.max(194, 242 - (h - 0.35) * 65)));
      roughBuf.img.data[idx] = rough;
      roughBuf.img.data[idx + 1] = rough;
      roughBuf.img.data[idx + 2] = rough;
      roughBuf.img.data[idx + 3] = 255;

      const ao = Math.round(Math.min(255, Math.max(155, 175 + h * 115)));
      aoBuf.img.data[idx] = ao;
      aoBuf.img.data[idx + 1] = ao;
      aoBuf.img.data[idx + 2] = ao;
      aoBuf.img.data[idx + 3] = 255;
    }
  }

  colorBuf.ctx.putImageData(colorBuf.img, 0, 0);
  normBuf.ctx.putImageData(normBuf.img, 0, 0);
  roughBuf.ctx.putImageData(roughBuf.img, 0, 0);
  aoBuf.ctx.putImageData(aoBuf.img, 0, 0);

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = quality === "high" ? 4 : 1;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const colorMap = configure(colorBuf.c, true);
  const normalMap = configure(normBuf.c, false);
  const roughnessMap = configure(roughBuf.c, false);
  const aoMap = configure(aoBuf.c, false);

  const bundle: ConcretePbrMaps = {
    colorMap,
    normalMap,
    roughnessMap,
    aoMap,
    // Cached globally across model switches; dispose is no-op to prevent tearing down shared GPU textures
    dispose: () => {},
  };

  cachedMaps.set(cacheKey, bundle);
  return bundle;
}
