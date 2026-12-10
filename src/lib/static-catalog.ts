import { seedProducts } from "@/content/products";
import { filterProducts } from "@/lib/filter-products";
import type { Product, ShopQuery } from "@/lib/types";

export function staticProducts(): Product[] {
  return seedProducts.map((product, index) => ({ ...product, id: index + 1, active: true }));
}

export function staticProductBySlug(slug: string) {
  return staticProducts().find((product) => product.slug === slug) ?? null;
}

export function filterStaticProducts(query: ShopQuery) {
  return filterProducts(staticProducts(), query);
}

export function relatedStaticProducts(product: Product, limit = 3) {
  return staticProducts()
    .filter((item) => item.slug !== product.slug)
    .map((item) => ({
      item,
      score:
        (item.flower === product.flower ? 2 : 0) +
        item.occasions.filter((occasion) => product.occasions.includes(occasion)).length,
    }))
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, "en-AU"))
    .slice(0, limit)
    .map((entry) => entry.item);
}
