import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seedProducts } from "@/content/products";
import { StaticProductPage } from "@/components/static/StaticProductPage";
import { staticProductBySlug } from "@/lib/static-catalog";

export function generateStaticParams() {
  return seedProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = staticProductBySlug((await params).slug);
  if (!product) return { title: "Not found" };
  return {
    title: product.name,
    description: product.summary,
    openGraph: {
      images: product.images[0] ? [{ url: product.images[0].src, alt: product.images[0].alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = staticProductBySlug((await params).slug);
  if (!product) notFound();
  return <StaticProductPage product={product} />;
}
