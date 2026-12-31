import * as THREE from "three";

export type GraphicsQuality = "low" | "medium" | "high";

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

/**
 * Generates a deterministic set of seamless concrete PBR texture maps
 * (albedo variation, Sobel normal map, matte roughness map, subtle cavity AO)
 * with zero external network downloads.
 */
export function createConcretePbrMaps(
  quality: GraphicsQuality = "medium",
  seed = 2026
): ConcretePbrMaps | null {
  if (typeof document === "undefined") return null;

  const size = QUALITY_SIZE[quality];
  const rand = makePrng(seed);

  // Build normalized scalar heightfield [0..1] representing concrete pores & grain
  const height = new Float32Array(size * size);
  for (let i = 0; i < height.length; i++) {
    height[i] = 0.56 + (rand() - 0.5) * 0.14;
  }

  // Add subtle trowel streaks (horizontal mineral bands)
  const streakCount = quality === "high" ? 90 : 45;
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

  // Carve realistic concrete air-pocket micro-pores
  const poreCount = Math.floor(size * (quality === "high" ? 6.5 : 4.2));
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

  // Helper to create canvas + ImageData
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

      // 1. Base color variation multiplier (neutral bright white-grey so material.color tints cleanly)
      const shade = Math.round(212 + (h - 0.5) * 76);
      colorBuf.img.data[idx] = shade;
      colorBuf.img.data[idx + 1] = shade;
      colorBuf.img.data[idx + 2] = Math.max(0, shade - 3);
      colorBuf.img.data[idx + 3] = 255;

      // 2. Sobel normal map (tangent-space)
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

      // 3. Roughness map: matte concrete (0.78–0.96 -> 199–245), pores rougher
      const rough = Math.round(Math.min(248, Math.max(194, 242 - (h - 0.35) * 65)));
      roughBuf.img.data[idx] = rough;
      roughBuf.img.data[idx + 1] = rough;
      roughBuf.img.data[idx + 2] = rough;
      roughBuf.img.data[idx + 3] = 255;

      // 4. Ambient occlusion: darken inside pores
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
    tex.anisotropy = quality === "high" ? 4 : 2;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const colorMap = configure(colorBuf.c, true);
  const normalMap = configure(normBuf.c, false);
  const roughnessMap = configure(roughBuf.c, false);
  const aoMap = configure(aoBuf.c, false);

  return {
    colorMap,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      colorMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}
