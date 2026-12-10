import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { listProducts } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const paths = ["/", "/shop", "/about", "/contact", "/faq", "/delivery", "/terms", "/privacy"];
  return [
    ...paths.map((path) => ({ url: `${base}${path === "/" ? "" : path}`, lastModified: now })),
    ...brand.occasions.map((item) => ({ url: `${base}/shop?occasion=${item.id}`, lastModified: now })),
    ...brand.flowers.map((item) => ({ url: `${base}/shop?flower=${item.id}`, lastModified: now })),
    ...listProducts({}).map((product) => ({ url: `${base}/product/${product.slug}`, lastModified: now })),
  ];
}
