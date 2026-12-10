import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@/config/brand";
import { StaticShop } from "@/components/static/StaticShop";

export const metadata: Metadata = {
  title: "Shop flowers",
  description: `Bouquets, plants and hampers from ${brand.name}, delivered across ${brand.deliveryArea}.`,
};

export default function ShopPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10">Loading the shop…</p>}>
      <StaticShop />
    </Suspense>
  );
}
