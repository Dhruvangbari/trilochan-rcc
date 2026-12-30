import type { Metadata } from "next";
import { Assets3DManager } from "@/features/admin/Assets3DManager";
import { getProducts } from "@/services/data-service";
import { getProduct3DAssets } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — 3D & AR Assets",
  robots: { index: false, follow: false },
};

export default async function Admin3DAssetsPage() {
  const [products, assets] = await Promise.all([
    getProducts({ includeUnpublished: true, includeArchived: true }),
    getProduct3DAssets(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          3D Models, AR &amp; Verified Dimensions
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Attach authorized GLB/GLTF/USDZ files and verified measurements. These
          dimensions power both AR scaling and the <code>/compare</code> page.
        </p>
      </div>
      <Assets3DManager products={products} initialAssets={assets} />
    </div>
  );
}
