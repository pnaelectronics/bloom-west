import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { brand } from "@/config/brand";
import { listProducts } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";
import { staticProducts } from "@/lib/static-catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = process.env.GITHUB_PAGES === "true";
  const origin = siteUrl();
  const prefix = pages ? "/bloom-west" : "";
  const now = new Date();
  const products = pages ? staticProducts() : listProducts({});
  const paths = ["/", "/shop", "/about", "/contact", "/faq", "/delivery", "/terms", "/privacy"];
  const href = (path: string) => `${origin}${prefix}${path === "/" ? (pages ? "/" : "") : path}`;
  return [
    ...paths.map((path) => ({ url: href(path), lastModified: now })),
    ...brand.occasions.map((item) => ({ url: `${origin}${prefix}/shop?occasion=${item.id}`, lastModified: now })),
    ...brand.flowers.map((item) => ({ url: `${origin}${prefix}/shop?flower=${item.id}`, lastModified: now })),
    ...products.map((product) => ({ url: `${origin}${prefix}/product/${product.slug}`, lastModified: now })),
  ];
}
